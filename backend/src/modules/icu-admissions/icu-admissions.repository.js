import pool from "../../config/database.js";

// Get All ICU Admissions
export const getAllIcuAdmissions = async () => {

    const result = await pool.query(`

        SELECT
            ia.admit_id,

            ia.patient_id,

            CASE
                WHEN pu.user_id IS NOT NULL
                THEN CONCAT(pu.fname, ' ', pu.lname)
                ELSE NULL
            END AS patient_name,

            ia.doctor_id,

            CASE
                WHEN du.user_id IS NOT NULL
                THEN CONCAT(du.fname, ' ', du.lname)
                ELSE NULL
            END AS doctor_name,

            ia.room_id,
            ir.room_num,
            ir.floor,

            TO_CHAR(
                ia.admit_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS admit_time,

            TO_CHAR(
                ia.discharge_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS discharge_time,

            ia.severity_level,

            ia.discharge_time IS NULL AS is_active

        FROM icu_admission ia

        LEFT JOIN users pu
            ON ia.patient_id = pu.user_id

        LEFT JOIN users du
            ON ia.doctor_id = du.user_id

        LEFT JOIN icu_room ir
            ON ia.room_id = ir.room_id

        ORDER BY
            (ia.discharge_time IS NULL) DESC,
            ia.admit_time DESC,
            ia.admit_id DESC

    `);

    return result.rows;
};


// Get ICU Admission Details
export const getIcuAdmissionDetails = async (admitId) => {

    const result = await pool.query(`

        WITH admission_details AS (

            SELECT

                ia.admit_id,

                -- Patient Information

                ia.patient_id,

                CASE
                    WHEN pu.user_id IS NOT NULL
                    THEN CONCAT(pu.fname, ' ', pu.lname)
                    ELSE NULL
                END AS patient_name,

                pu.phone AS patient_phone,
                p.emergency_phone,


                -- Supervising Doctor

                ia.doctor_id,

                CASE
                    WHEN du.user_id IS NOT NULL
                    THEN CONCAT(du.fname, ' ', du.lname)
                    ELSE NULL
                END AS doctor_name,

                d.department_id,
                dep.name AS department_name,


                -- ICU Room

                ia.room_id,
                ir.room_num,
                ir.floor,


                -- Admission Information

                TO_CHAR(
                    ia.admit_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS admit_time,

                TO_CHAR(
                    ia.discharge_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS discharge_time,

                ia.severity_level,

                ia.discharge_time IS NULL AS is_active,


                -- Billable Days

                GREATEST(

                    1,

                    CEIL(

                        EXTRACT(EPOCH FROM (

                            COALESCE(
                                ia.discharge_time,
                                LOCALTIMESTAMP
                            ) - ia.admit_time

                        )) / 86400

                    )

                )::INT AS billable_days,


                -- Current Insurance Information

                CASE

                    WHEN i.insurance_id IS NOT NULL

                    THEN JSON_BUILD_OBJECT(

                        'insurance_id', i.insurance_id,
                        'company_name', i.company_name,
                        'coverage_percent', i.coverage_percent

                    )

                    ELSE NULL

                END AS current_insurance,


                -- Current Daily Price

                CASE

                    WHEN ia.discharge_time IS NULL
                    THEN ir.price_per_day

                    ELSE NULL

                END AS current_price_per_day


            FROM icu_admission ia


            LEFT JOIN patient p
                ON ia.patient_id = p.patient_id

            LEFT JOIN users pu
                ON p.patient_id = pu.user_id


            LEFT JOIN doctor d
                ON ia.doctor_id = d.doctor_id

            LEFT JOIN users du
                ON d.doctor_id = du.user_id

            LEFT JOIN department dep
                ON d.department_id = dep.department_id


            LEFT JOIN icu_room ir
                ON ia.room_id = ir.room_id


            LEFT JOIN patient_insurance pi
                ON p.patient_id = pi.patient_id

            LEFT JOIN insurance i
                ON pi.insurance_id = i.insurance_id


            WHERE ia.admit_id = $1

        ),


        -- Payment History

        payment_totals AS (

            SELECT

                COUNT(*) AS payment_count,

                COALESCE(
                    SUM(price),
                    0
                ) AS total_paid

            FROM payment

            WHERE patient_id = (

                SELECT patient_id

                FROM admission_details

                WHERE is_active = TRUE

            )

        ),


        -- Previously Used Loyalty Rewards

        loyalty_rewards AS (

            SELECT

                COUNT(*) AS used_rewards

            FROM discount

            WHERE type = 'LOYALTY'

              AND patient_id = (

                  SELECT patient_id

                  FROM admission_details

                  WHERE is_active = TRUE

              )

        ),


        -- Determine Eligible Reward

        eligible_reward AS (

            SELECT

                ad.admit_id,

                CASE

                    WHEN pt.payment_count = 0

                    THEN 'FIRST_PAYMENT'::discount_type


                    WHEN FLOOR(
                        pt.total_paid / 10000
                    ) > lr.used_rewards

                    THEN 'LOYALTY'::discount_type


                    ELSE NULL

                END AS eligible_discount,


                COALESCE(

                    (
                        ad.current_insurance
                        ->> 'coverage_percent'
                    )::NUMERIC,

                    0

                ) AS insurance_percent


            FROM admission_details ad

            CROSS JOIN payment_totals pt

            CROSS JOIN loyalty_rewards lr


            WHERE ad.is_active = TRUE
              AND ad.patient_id IS NOT NULL

        ),


        -- Get Discount Percentages

        reward_details AS (

            SELECT

                er.admit_id,

                er.eligible_discount,

                er.insurance_percent,

                CASE

                    WHEN er.eligible_discount IS NULL

                    THEN 0::NUMERIC

                    ELSE ds.percent

                END AS reward_discount_percent


            FROM eligible_reward er


            LEFT JOIN discount_settings ds

                ON er.eligible_discount = ds.type

        ),


        -- Combine Insurance and Reward Discounts

        combined_discounts AS (

            SELECT

                rd.*,

                100 * (

                    1 -

                    (

                        (1 - reward_discount_percent / 100)

                        *

                        (1 - insurance_percent / 100)

                    )

                ) AS discount_percent


            FROM reward_details rd

        ),


        -- Calculate Original and Final Price

        price_details AS (

            SELECT

                ad.*,

                ROUND(

                    ad.billable_days *
                    ad.current_price_per_day,

                    2

                ) AS estimated_cost,


                CASE

                    WHEN cd.reward_discount_percent > 0

                    THEN cd.eligible_discount

                    ELSE NULL

                END AS discount_type,


                cd.reward_discount_percent,

                cd.insurance_percent,

                cd.discount_percent,


                ROUND(

                    ad.billable_days *
                    ad.current_price_per_day *

                    (
                        1 - cd.discount_percent / 100
                    ),

                    2

                ) AS final_price


            FROM admission_details ad


            LEFT JOIN combined_discounts cd
                ON ad.admit_id = cd.admit_id

        )


        -- Final Response

        SELECT

            pd.*,

            pd.estimated_cost -
            pd.final_price AS discount_amount

        FROM price_details pd

    `, [admitId]);


    return result.rows[0] ?? null;

};




// Admit Patient to ICU Room
export const createDoctorICUAdmission = async (
    doctorId,
    startTime,
    data
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // ==================== Lock Doctor ====================

        const doctorResult = await client.query(`

            SELECT doctor_id

            FROM doctor

            WHERE doctor_id = $1

            FOR UPDATE

        `, [doctorId]);


        if (doctorResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return {
                status: "BOOKING_NOT_FOUND"
            };
        }


        // ==================== Lock Session ====================

        const sessionResult = await client.query(`

            SELECT is_booked

            FROM dr_session

            WHERE doctor_id = $1

                AND start_time = $2::TIMESTAMP

            FOR UPDATE

        `, [
            doctorId,
            startTime
        ]);


        if (
            sessionResult.rowCount === 0 ||
            !sessionResult.rows[0].is_booked
        ) {

            await client.query("ROLLBACK");

            return {
                status: "BOOKING_NOT_FOUND"
            };
        }


        // ==================== Get Booked Patient ====================

        const bookingResult = await client.query(`

            SELECT patient_id

            FROM session_booking

            WHERE doctor_id = $1

                AND start_time = $2::TIMESTAMP

            FOR UPDATE

        `, [
            doctorId,
            startTime
        ]);


        if (bookingResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return {
                status: "BOOKING_NOT_FOUND"
            };
        }


        const patientId =
            bookingResult.rows[0].patient_id;


        // ==================== Lock Patient ====================

        const patientResult = await client.query(`

            SELECT patient_id

            FROM patient

            WHERE patient_id = $1

            FOR NO KEY UPDATE

        `, [patientId]);


        if (patientResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return {
                status: "PATIENT_NOT_FOUND"
            };
        }


        // ==================== Check Active Admission ====================

        const activeAdmissionResult =
            await client.query(`

                SELECT admit_id

                FROM icu_admission

                WHERE patient_id = $1

                    AND discharge_time IS NULL

            `, [patientId]);


        if (activeAdmissionResult.rowCount > 0) {

            await client.query("ROLLBACK");

            return {
                status: "ALREADY_ADMITTED"
            };
        }


        // ==================== Lock ICU Room ====================

        const roomResult = await client.query(`

            SELECT

                room_id,

                capacity,

                busy_beds

            FROM icu_room

            WHERE room_id = $1

            FOR UPDATE

        `, [data.room_id]);


        if (roomResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return {
                status: "ROOM_NOT_FOUND"
            };
        }


        const room = roomResult.rows[0];


        // ==================== Check Available Beds ====================

        if (room.busy_beds >= room.capacity) {

            await client.query("ROLLBACK");

            return {
                status: "ROOM_FULL"
            };
        }


        // ==================== Create ICU Admission ====================

        const admissionResult = await client.query(`

            INSERT INTO icu_admission (

                patient_id,

                room_id,

                doctor_id,

                severity_level

            )

            VALUES ($1, $2, $3, $4)

            RETURNING admit_id

        `, [

            patientId,

            data.room_id,

            doctorId,

            data.severity_level

        ]);


        const admitId =
            admissionResult.rows[0].admit_id;


        // Admission trigger automatically increments busy_beds


        // ==================== Retrieve Admission Details ====================

        const result = await client.query(`

            SELECT

                ia.admit_id,

                ia.patient_id,

                CONCAT(
                    pu.fname,
                    ' ',
                    pu.lname
                ) AS patient_name,


                ia.doctor_id,

                CONCAT(
                    du.fname,
                    ' ',
                    du.lname
                ) AS doctor_name,


                ia.room_id,

                r.room_num,

                r.floor,

                r.capacity,

                r.busy_beds,

                (r.capacity - r.busy_beds)
                    AS available_beds,

                r.price_per_day,


                ia.severity_level,


                TO_CHAR(

                    ia.admit_time,

                    'YYYY-MM-DD"T"HH24:MI:SS.US'

                ) AS admit_time,


                TO_CHAR(

                    ia.discharge_time,

                    'YYYY-MM-DD"T"HH24:MI:SS.US'

                ) AS discharge_time,


                (ia.discharge_time IS NULL)
                    AS is_active


            FROM icu_admission ia


            JOIN users pu
                ON ia.patient_id = pu.user_id


            JOIN users du
                ON ia.doctor_id = du.user_id


            JOIN icu_room r
                ON ia.room_id = r.room_id


            WHERE ia.admit_id = $1

        `, [admitId]);


        if (result.rowCount === 0) {

            throw new Error(
                "Failed to retrieve created ICU admission"
            );
        }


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






// Get Doctor Supervised ICU Admissions
export const getDoctorICUAdmissions = async (doctorId) => {

    const result = await pool.query(`

        SELECT

            ia.admit_id,

            ia.patient_id,

            CASE
                WHEN pu.user_id IS NOT NULL
                THEN CONCAT(pu.fname, ' ', pu.lname)
                ELSE NULL
            END AS patient_name,


            ia.doctor_id,

            CONCAT(
                du.fname,
                ' ',
                du.lname
            ) AS doctor_name,


            ia.room_id,

            r.room_num,

            r.floor,


            ia.severity_level,


            TO_CHAR(
                ia.admit_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS admit_time,


            TO_CHAR(
                ia.discharge_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS discharge_time,


            (ia.discharge_time IS NULL)
                AS is_active


        FROM icu_admission ia


        LEFT JOIN users pu
            ON ia.patient_id = pu.user_id


        JOIN users du
            ON ia.doctor_id = du.user_id


        LEFT JOIN icu_room r
            ON ia.room_id = r.room_id


        WHERE ia.doctor_id = $1


        ORDER BY

            (ia.discharge_time IS NULL) DESC,

            ia.admit_time DESC,

            ia.admit_id DESC

    `, [doctorId]);


    return result.rows;

};


// Get Doctor ICU Admission Details
export const getDoctorICUAdmissionDetails = async (
    doctorId,
    admitId
) => {

    const result = await pool.query(`

        SELECT

            ia.admit_id,

            ia.severity_level,

            ia.doctor_id,

            CONCAT(
                du.fname,
                ' ',
                du.lname
            ) AS doctor_name,


            TO_CHAR(
                ia.admit_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS admit_time,


            TO_CHAR(
                ia.discharge_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS discharge_time,


            (ia.discharge_time IS NULL)
                AS is_active,


            -- Patient Information

            CASE

                WHEN p.patient_id IS NULL THEN NULL

                ELSE JSONB_BUILD_OBJECT(

                    'patient_id', p.patient_id,

                    'patient_name',
                        CONCAT(pu.fname, ' ', pu.lname),

                    'bdate',
                        TO_CHAR(pu.bdate, 'YYYY-MM-DD'),

                    'gender', pu.gender

                )

            END AS patient,


            -- Medical Record

            CASE

                WHEN p.patient_id IS NULL THEN NULL

                ELSE JSONB_BUILD_OBJECT(

                    'blood_type', p.blood_type,


                    'allergies', ARRAY(

                        SELECT name

                        FROM patient_allergies

                        WHERE patient_id = p.patient_id

                        ORDER BY name

                    ),


                    'chronic_diseases', ARRAY(

                        SELECT name

                        FROM patient_chronic_diseases

                        WHERE patient_id = p.patient_id

                        ORDER BY name

                    ),


                    'previous_surgeries', ARRAY(

                        SELECT name

                        FROM patient_previous_surgeries

                        WHERE patient_id = p.patient_id

                        ORDER BY name

                    ),


                    'current_medications', ARRAY(

                        SELECT name

                        FROM patient_current_medications

                        WHERE patient_id = p.patient_id

                        ORDER BY name

                    )

                )

            END AS medical_record,


            -- ICU Room Information

            CASE

                WHEN r.room_id IS NULL THEN NULL

                ELSE JSONB_BUILD_OBJECT(

                    'room_id', r.room_id,

                    'room_num', r.room_num,

                    'floor', r.floor

                )

            END AS room,


            -- Vital Signs History

            COALESCE(

                (

                    SELECT JSONB_AGG(

                        JSONB_BUILD_OBJECT(

                            'reading_time',

                                TO_CHAR(
                                    v.reading_time,
                                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                                ),


                            'blood_pressure',
                                v.blood_pressure,


                            'heart_rate',
                                v.heart_rate,


                            'oxygen_saturation',
                                v.oxygen_saturation,


                            'temperature',
                                v.temperature,


                            'nurse_id',
                                v.nurse_id,


                            'nurse_name',

                                CASE

                                    WHEN nu.user_id IS NOT NULL

                                    THEN CONCAT(
                                        nu.fname,
                                        ' ',
                                        nu.lname
                                    )

                                    ELSE NULL

                                END

                        )

                        ORDER BY v.reading_time ASC

                    )

                    FROM vital_sign_log v

                    LEFT JOIN users nu
                        ON v.nurse_id = nu.user_id

                    WHERE v.admit_id = ia.admit_id

                ),

                '[]'::JSONB

            ) AS vital_signs,


            -- Blood Requests History

            COALESCE(

                (

                    SELECT JSONB_AGG(

                        JSONB_BUILD_OBJECT(

                            'request_id',
                                br.request_id,


                            'admission_id',
                                br.admission_id,


                            'doctor_id',
                                br.doctor_id,


                            'blood_type',
                                br.blood_type,


                            'quantity',
                                br.quantity,


                            'status',
                                br.status,


                            'requested_at',

                                TO_CHAR(
                                    br.requested_at,
                                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                                ),


                            'allocated_quantity',
                                allocation.allocated_quantity,


                            'remaining_quantity',

                                br.quantity -
                                allocation.allocated_quantity

                        )

                        ORDER BY
                            br.requested_at DESC,
                            br.request_id DESC

                    )

                    FROM blood_request br


                    CROSS JOIN LATERAL (

                        SELECT
                            COUNT(*)::INT AS allocated_quantity

                        FROM blood_requirement breq

                        WHERE breq.request_id = br.request_id

                    ) allocation


                    WHERE br.admission_id = ia.admit_id

                ),

                '[]'::JSONB

            ) AS blood_requests


        FROM icu_admission ia


        JOIN users du
            ON ia.doctor_id = du.user_id


        LEFT JOIN patient p
            ON ia.patient_id = p.patient_id


        LEFT JOIN users pu
            ON p.patient_id = pu.user_id


        LEFT JOIN icu_room r
            ON ia.room_id = r.room_id


        WHERE ia.admit_id = $1

          AND ia.doctor_id = $2

    `, [

        admitId,

        doctorId

    ]);


    return result.rows[0] ?? null;

};



// Update Doctor ICU Admission Severity
export const updateDoctorICUAdmissionSeverity = async (
    doctorId,
    admitId,
    severityLevel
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


        const admission = admissionResult.rows[0];


        // Prevent updates after discharge

        if (admission.discharge_time !== null) {

            await client.query("ROLLBACK");

            return {
                status: "ALREADY_DISCHARGED"
            };

        }


        // Update severity level

        const result = await client.query(`

            UPDATE icu_admission

            SET severity_level = $3

            WHERE admit_id = $1
                AND doctor_id = $2
                AND discharge_time IS NULL

            RETURNING

                admit_id,

                patient_id,

                doctor_id,

                severity_level,

                (discharge_time IS NULL)
                    AS is_active

        `, [
            admitId,
            doctorId,
            severityLevel
        ]);


        if (result.rowCount === 0) {

            throw new Error(
                "Failed to update ICU admission severity"
            );

        }


        await client.query("COMMIT");


        return {

            status: "UPDATED",

            data: result.rows[0]

        };


    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();

    }

};