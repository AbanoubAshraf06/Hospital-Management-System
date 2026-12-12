import pool from "../../config/database.js";


export const createDoctorBloodRequest = async (
    doctorId,
    admitId,
    data
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Check admission ownership and lock admission

        const admissionResult = await client.query(`

            SELECT
                admit_id,
                discharge_time

            FROM icu_admission

            WHERE admit_id = $1
              AND doctor_id = $2

            FOR UPDATE

        `, [
            admitId,
            doctorId
        ]);


        if (admissionResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return {
                status: "ADMISSION_NOT_FOUND"
            };

        }


        // Check admission status

        if (
            admissionResult.rows[0].discharge_time !== null
        ) {

            await client.query("ROLLBACK");

            return {
                status: "ALREADY_DISCHARGED"
            };

        }


        // Create blood request

        const result = await client.query(`

            INSERT INTO blood_request (

                admission_id,

                doctor_id,

                blood_type,

                quantity

            )

            VALUES ($1, $2, $3, $4)

            RETURNING

                request_id,

                admission_id,

                doctor_id,

                blood_type,

                quantity,

                status,

                TO_CHAR(
                    requested_at,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS requested_at,

                0 AS allocated_quantity,

                quantity AS remaining_quantity

        `, [

            admitId,

            doctorId,

            data.blood_type,

            data.quantity

        ]);


        await client.query("COMMIT");


        return {

            status: "CREATED",

            data: result.rows[0]

        };


    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();

    }

};


// Get Blood Requests for Nurse's Assigned ICU Room
export const getNurseBloodRequests = async (nurseId) => {

    const result = await pool.query(`

        SELECT

            n.room_id AS assigned_room_id,

            requests.*

        FROM nurse n

        JOIN users u
            ON n.nurse_id = u.user_id

        LEFT JOIN LATERAL (

            SELECT

                br.request_id,

                br.admission_id,

                ia.patient_id,

                CASE
                    WHEN pu.user_id IS NOT NULL
                    THEN CONCAT(pu.fname, ' ', pu.lname)
                    ELSE NULL
                END AS patient_name,

                br.doctor_id,

                CASE
                    WHEN du.user_id IS NOT NULL
                    THEN CONCAT(du.fname, ' ', du.lname)
                    ELSE NULL
                END AS doctor_name,

                ia.room_id,
                ir.room_num,
                ir.floor,

                br.blood_type,
                br.quantity,
                br.status,

                TO_CHAR(
                    br.requested_at,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS requested_at,

                allocation.allocated_quantity,

                br.quantity - allocation.allocated_quantity
                    AS remaining_quantity

            FROM blood_request br

            JOIN icu_admission ia
                ON br.admission_id = ia.admit_id

            JOIN icu_room ir
                ON ia.room_id = ir.room_id

            LEFT JOIN users pu
                ON ia.patient_id = pu.user_id

            LEFT JOIN users du
                ON br.doctor_id = du.user_id

            CROSS JOIN LATERAL (

                SELECT COUNT(*)::INT AS allocated_quantity

                FROM blood_requirement breq

                WHERE breq.request_id = br.request_id

            ) allocation

            WHERE ia.room_id = n.room_id

              AND ia.discharge_time IS NULL

        ) requests ON TRUE

        WHERE n.nurse_id = $1
          AND u.role = 'nurse'

        ORDER BY
            requests.requested_at DESC,
            requests.request_id DESC

    `, [nurseId]);


    if (result.rowCount === 0) {

        return {
            status: "NURSE_NOT_FOUND"
        };
    }


    if (result.rows[0].assigned_room_id === null) {

        return {
            status: "NO_ROOM_ASSIGNED",
            data: []
        };
    }


    const requests = result.rows

        .filter(row => row.request_id !== null)

        .map(({ assigned_room_id, ...request }) => request);


    return {
        status: "OK",
        data: requests
    };

};


// Fulfill Blood Request
export const fulfillNurseBloodRequest = async (
    nurseId,
    requestId,
    bagIds
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        const abort = async (status) => {

            await client.query("ROLLBACK");

            return { status };

        };


        // ==================== Lock Nurse ====================

        const nurseResult = await client.query(`

            SELECT room_id

            FROM nurse

            WHERE nurse_id = $1

            FOR SHARE

        `, [nurseId]);


        if (nurseResult.rowCount === 0) {

            return await abort("NURSE_NOT_FOUND");

        }


        const nurseRoomId =
            nurseResult.rows[0].room_id;


        if (nurseRoomId === null) {

            return await abort("NO_ROOM_ASSIGNED");

        }


        // ==================== Lock Admission ====================

        const admissionResult = await client.query(`

            SELECT
                ia.admit_id,
                ia.discharge_time

            FROM icu_admission ia

            JOIN blood_request br
                ON ia.admit_id = br.admission_id

            WHERE br.request_id = $1
              AND ia.room_id = $2

            FOR UPDATE OF ia

        `, [
            requestId,
            nurseRoomId
        ]);


        if (admissionResult.rowCount === 0) {

            return await abort("REQUEST_NOT_FOUND");

        }


        const admission =
            admissionResult.rows[0];


        if (admission.discharge_time !== null) {

            return await abort("ALREADY_DISCHARGED");

        }


        // ==================== Lock Blood Request ====================

        const requestResult = await client.query(`

            SELECT
                request_id,
                admission_id,
                blood_type,
                quantity,
                status

            FROM blood_request

            WHERE request_id = $1
              AND admission_id = $2

            FOR UPDATE

        `, [
            requestId,
            admission.admit_id
        ]);


        if (requestResult.rowCount === 0) {

            return await abort("REQUEST_NOT_FOUND");

        }


        const request =
            requestResult.rows[0];


        if (request.status === "FULFILLED") {

            return await abort("ALREADY_FULFILLED");

        }


        if (request.status === "CANCELLED") {

            return await abort("REQUEST_CANCELLED");

        }


        // ==================== Count Allocated Bags ====================

        const allocationResult = await client.query(`

            SELECT
                COUNT(*)::INT AS allocated_quantity

            FROM blood_requirement

            WHERE request_id = $1

        `, [requestId]);


        const allocatedQuantity =
            allocationResult.rows[0].allocated_quantity;


        const remainingQuantity =
            request.quantity - allocatedQuantity;


        if (bagIds.length > remainingQuantity) {

            return await abort("QUANTITY_EXCEEDED");

        }


        // ==================== Lock Selected Blood Bags ====================

        const bagsResult = await client.query(`

            SELECT
                bag_id,
                blood_type,
                is_used

            FROM blood_bank

            WHERE bag_id = ANY($1::INT[])

            ORDER BY bag_id

            FOR UPDATE

        `, [bagIds]);


        if (bagsResult.rowCount !== bagIds.length) {

            return await abort("BAG_NOT_FOUND");

        }


        // ==================== Validate Blood Bags ====================

        for (const bag of bagsResult.rows) {

            if (bag.is_used) {

                return await abort("BAG_ALREADY_USED");

            }


            if (bag.blood_type !== request.blood_type) {

                return await abort("BLOOD_TYPE_MISMATCH");

            }

        }


        // ==================== Allocate Blood Bags ====================

        await client.query(`

            INSERT INTO blood_requirement (
                bag_id,
                admission_id,
                request_id
            )

            SELECT
                bag_id,
                $2,
                $3

            FROM UNNEST($1::INT[]) AS bags(bag_id)

        `, [
            bagIds,
            admission.admit_id,
            requestId
        ]);


        // trg_blood_insert automatically sets is_used = TRUE


        // ==================== Calculate New Status ====================

        const newAllocatedQuantity =
            allocatedQuantity + bagIds.length;


        const newRemainingQuantity =
            request.quantity - newAllocatedQuantity;


        const newStatus =
            newRemainingQuantity === 0
                ? "FULFILLED"
                : "PENDING";


        // ==================== Update Request ====================

        const result = await client.query(`

            UPDATE blood_request

            SET status = $2

            WHERE request_id = $1

            RETURNING
                request_id,
                admission_id,
                doctor_id,
                blood_type,
                quantity,
                status,

                TO_CHAR(
                    requested_at,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS requested_at

        `, [
            requestId,
            newStatus
        ]);


        await client.query("COMMIT");


        return {

            status: "OK",

            data: {

                ...result.rows[0],

                allocated_quantity:
                    newAllocatedQuantity,

                remaining_quantity:
                    newRemainingQuantity,

                newly_allocated_bag_ids:
                    bagIds

            }

        };


    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();

    }

};


// Cancel Doctor Blood Request
export const cancelDoctorBloodRequest = async (
    doctorId,
    requestId
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        const abort = async (status) => {

            await client.query("ROLLBACK");

            return { status };

        };


        // ==================== Lock Admission ====================

        const admissionResult = await client.query(`

            SELECT
                ia.admit_id,
                ia.discharge_time

            FROM icu_admission ia

            JOIN blood_request br
                ON ia.admit_id = br.admission_id

            WHERE br.request_id = $1
              AND br.doctor_id = $2
              AND ia.doctor_id = $2

            FOR UPDATE OF ia

        `, [
            requestId,
            doctorId
        ]);


        if (admissionResult.rowCount === 0) {

            return await abort("REQUEST_NOT_FOUND");

        }


        const admission = admissionResult.rows[0];


        if (admission.discharge_time !== null) {

            return await abort("ALREADY_DISCHARGED");

        }


        // ==================== Lock Blood Request ====================

        const requestResult = await client.query(`

            SELECT
                request_id,
                status

            FROM blood_request

            WHERE request_id = $1
              AND doctor_id = $2
              AND admission_id = $3

            FOR UPDATE

        `, [
            requestId,
            doctorId,
            admission.admit_id
        ]);


        if (requestResult.rowCount === 0) {

            return await abort("REQUEST_NOT_FOUND");

        }


        const request = requestResult.rows[0];


        if (request.status === "FULFILLED") {

            return await abort("ALREADY_FULFILLED");

        }


        if (request.status === "CANCELLED") {

            return await abort("ALREADY_CANCELLED");

        }


        // ==================== Cancel Request ====================

        const result = await client.query(`

            UPDATE blood_request

            SET status = 'CANCELLED'

            WHERE request_id = $1

            RETURNING
                request_id,
                admission_id,
                doctor_id,
                blood_type,
                quantity,
                status,

                TO_CHAR(
                    requested_at,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS requested_at

        `, [requestId]);


        // ==================== Count Allocated Bags ====================

        const allocationResult = await client.query(`

            SELECT
                COUNT(*)::INT AS allocated_quantity

            FROM blood_requirement

            WHERE request_id = $1

        `, [requestId]);


        const allocatedQuantity =
            allocationResult.rows[0].allocated_quantity;


        await client.query("COMMIT");


        return {

            status: "OK",

            data: {

                ...result.rows[0],

                allocated_quantity:
                    allocatedQuantity,

                remaining_quantity:
                    result.rows[0].quantity -
                    allocatedQuantity

            }

        };


    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();

    }

};