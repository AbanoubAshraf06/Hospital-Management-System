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