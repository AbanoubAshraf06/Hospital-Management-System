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


// Get Patient ICU Admissions (Active & Discharged)
export const getPatientIcuAdmissions = async (patientId) => {

    const patientResult = await pool.query(`
        SELECT 1
        FROM patient
        WHERE patient_id = $1
    `, [patientId]);

    if (patientResult.rowCount === 0) {

        return { status: "PATIENT_NOT_FOUND" };
    }

    const query = `
        WITH payment_totals AS (

            SELECT
                COUNT(*) AS payment_count,
                COALESCE(SUM(price), 0) AS total_paid

            FROM payment

            WHERE patient_id = $1
        ),

        loyalty_rewards AS (

            SELECT
                COUNT(*) AS used_rewards

            FROM discount

            WHERE patient_id = $1
              AND type = 'LOYALTY'
        ),

        patient_discount AS (

            SELECT
                CASE
                    WHEN pt.payment_count = 0
                    THEN 'FIRST_PAYMENT'::discount_type

                    WHEN FLOOR(pt.total_paid / 10000) > lr.used_rewards
                    THEN 'LOYALTY'::discount_type

                    ELSE NULL
                END AS eligible_discount,

                COALESCE(i.coverage_percent, 0) AS insurance_percent

            FROM payment_totals pt

            CROSS JOIN loyalty_rewards lr

            LEFT JOIN patient_insurance pi
                ON pi.patient_id = $1

            LEFT JOIN insurance i
                ON pi.insurance_id = i.insurance_id
        ),

        discount_rates AS (

            SELECT
                pd.eligible_discount,

                CASE
                    WHEN pd.eligible_discount IS NULL
                    THEN 0::NUMERIC
                    ELSE COALESCE(ds.percent, 0)
                END AS reward_discount_percent,

                pd.insurance_percent

            FROM patient_discount pd

            LEFT JOIN discount_settings ds
                ON pd.eligible_discount = ds.type
        ),

        combined_discount AS (

            SELECT
                dr.eligible_discount,
                dr.reward_discount_percent,
                dr.insurance_percent,

                100 * (
                    1 -
                    (
                        (1 - dr.reward_discount_percent / 100)
                        *
                        (1 - dr.insurance_percent / 100)
                    )
                ) AS discount_percent

            FROM discount_rates dr
        ),

        admission_items AS (

            SELECT
                ia.admit_id,

                ia.doctor_id,

                CASE
                    WHEN du.user_id IS NOT NULL
                    THEN CONCAT(du.fname, ' ', du.lname)
                    ELSE NULL
                END AS doctor_name,

                d.department_id,
                dep.name AS department_name,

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

                ia.discharge_time IS NULL AS is_active,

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

                CASE
                    WHEN ia.discharge_time IS NULL
                    THEN ir.price_per_day
                    ELSE NULL
                END AS current_price_per_day

            FROM icu_admission ia

            LEFT JOIN doctor d
                ON ia.doctor_id = d.doctor_id

            LEFT JOIN users du
                ON d.doctor_id = du.user_id

            LEFT JOIN department dep
                ON d.department_id = dep.department_id

            LEFT JOIN icu_room ir
                ON ia.room_id = ir.room_id

            WHERE ia.patient_id = $1
        ),

        priced_admissions AS (

            SELECT
                ai.*,

                CASE
                    WHEN ai.is_active = TRUE AND ai.current_price_per_day IS NOT NULL
                    THEN ROUND(
                        ai.billable_days * ai.current_price_per_day,
                        2
                    )
                    ELSE NULL
                END AS estimated_cost,

                CASE
                    WHEN ai.is_active = FALSE OR ai.current_price_per_day IS NULL THEN NULL
                    WHEN cd.reward_discount_percent > 0 THEN cd.eligible_discount
                    ELSE NULL
                END AS discount_type,

                CASE
                    WHEN ai.is_active = FALSE OR ai.current_price_per_day IS NULL THEN NULL
                    ELSE cd.reward_discount_percent
                END AS reward_discount_percent,

                CASE
                    WHEN ai.is_active = FALSE OR ai.current_price_per_day IS NULL THEN NULL
                    ELSE cd.insurance_percent
                END AS insurance_percent,

                CASE
                    WHEN ai.is_active = FALSE OR ai.current_price_per_day IS NULL THEN NULL
                    ELSE cd.discount_percent
                END AS discount_percent,

                CASE
                    WHEN ai.is_active = FALSE OR ai.current_price_per_day IS NULL THEN NULL
                    ELSE ROUND(
                        ai.billable_days * ai.current_price_per_day *
                        (1 - cd.discount_percent / 100),
                        2
                    )
                END AS final_price

            FROM admission_items ai

            CROSS JOIN combined_discount cd
        )

        SELECT
            pa.admit_id,
            pa.doctor_id,
            pa.doctor_name,
            pa.department_id,
            pa.department_name,
            pa.room_id,
            pa.room_num,
            pa.floor,
            pa.admit_time,
            pa.discharge_time,
            pa.severity_level,
            pa.is_active,
            pa.billable_days,
            pa.current_price_per_day,
            pa.estimated_cost,
            pa.discount_type,
            pa.reward_discount_percent,
            pa.insurance_percent,
            pa.discount_percent,
            CASE
                WHEN pa.estimated_cost IS NULL OR pa.final_price IS NULL THEN NULL
                ELSE pa.estimated_cost - pa.final_price
            END AS discount_amount,
            pa.final_price

        FROM priced_admissions pa

        ORDER BY
            pa.is_active DESC,
            pa.admit_time DESC,
            pa.admit_id DESC
    `;

    const result = await pool.query(query, [patientId]);

    return {
        status: "OK",
        data: result.rows
    };
};

// Get Patient ICU Admission Details
export const getPatientIcuAdmissionDetails = async (
    patientId,
    admitId
) => {

    const patientResult = await pool.query(`
        SELECT 1
        FROM patient
        WHERE patient_id = $1
    `, [patientId]);

    if (patientResult.rowCount === 0) {

        return { status: "PATIENT_NOT_FOUND" };
    }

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


            WHERE ia.patient_id = $1
              AND ia.admit_id = $2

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

            WHERE patient_id = $1

        ),


        -- Previously Used Loyalty Rewards

        loyalty_rewards AS (

            SELECT

                COUNT(*) AS used_rewards

            FROM discount

            WHERE type = 'LOYALTY'

              AND patient_id = $1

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

                    ELSE COALESCE(ds.percent, 0)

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

    `, [patientId, admitId]);

    if (result.rowCount === 0) {

        return { status: "ADMISSION_NOT_FOUND" };
    }

    return {
        status: "OK",
        data: result.rows[0]
    };
};

// Get Nurse Assigned Room ICU Admissions
export const getNurseRoomAdmissions = async (nurseId) => {

    const nurseResult = await pool.query(`
        SELECT
            n.nurse_id,
            n.room_id
        FROM users u
        JOIN nurse n
            ON u.user_id = n.nurse_id
        WHERE u.user_id = $1
          AND u.role = 'nurse'
    `, [nurseId]);

    if (nurseResult.rowCount === 0) {

        return { status: "NURSE_NOT_FOUND" };
    }

    const { room_id: roomId } = nurseResult.rows[0];

    if (roomId === null) {

        return {
            status: "NO_ROOM_ASSIGNED",
            data: []
        };
    }

    const result = await pool.query(`

        SELECT

            ia.admit_id,

            ia.patient_id,

            CASE
                WHEN pu.user_id IS NOT NULL
                THEN CONCAT(pu.fname, ' ', pu.lname)
                ELSE NULL
            END AS patient_name,

            pu.phone AS patient_phone,
            pu.gender AS patient_gender,
            TO_CHAR(pu.bdate, 'YYYY-MM-DD') AS patient_bdate,
            p.emergency_phone,

            ia.doctor_id,

            CASE
                WHEN du.user_id IS NOT NULL
                THEN CONCAT(du.fname, ' ', du.lname)
                ELSE NULL
            END AS doctor_name,

            d.department_id,
            dep.name AS department_name,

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

        WHERE ia.room_id = $1

        ORDER BY
            (ia.discharge_time IS NULL) DESC,
            ia.admit_time DESC,
            ia.admit_id DESC

    `, [roomId]);

    return {
        status: "OK",
        data: result.rows
    };

};

// Discharge Patient from Assigned ICU Room
export const dischargePatientAdmission = async (nurseId, admitId) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        // 1. Verify nurse and check assigned room
        const nurseResult = await client.query(`
            SELECT
                n.nurse_id,
                n.room_id
            FROM users u
            JOIN nurse n
                ON u.user_id = n.nurse_id
            WHERE u.user_id = $1
              AND u.role = 'nurse'
            FOR SHARE OF n
        `, [nurseId]);

        if (nurseResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "NURSE_NOT_FOUND" };
        }

        const { room_id: nurseRoomId } = nurseResult.rows[0];

        if (nurseRoomId === null) {

            await client.query("ROLLBACK");

            return { status: "NO_ROOM_ASSIGNED" };
        }

        // 2. Lock assigned ICU room first (consistent lock order before trg_admission_update)
        const roomResult = await client.query(`
            SELECT room_id
            FROM icu_room
            WHERE room_id = $1
            FOR UPDATE
        `, [nurseRoomId]);

        if (roomResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "NO_ROOM_ASSIGNED" };
        }

        // 3. Lock and inspect the ICU admission
        const admissionResult = await client.query(`
            SELECT
                admit_id,
                patient_id,
                doctor_id,
                room_id,
                discharge_time
            FROM icu_admission
            WHERE admit_id = $1
            FOR UPDATE
        `, [admitId]);

        if (admissionResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "ADMISSION_NOT_FOUND" };
        }

        const admission = admissionResult.rows[0];

        if (admission.room_id !== nurseRoomId) {

            await client.query("ROLLBACK");

            return { status: "WRONG_ROOM" };
        }

        if (admission.discharge_time !== null) {

            await client.query("ROLLBACK");

            return { status: "ALREADY_DISCHARGED" };
        }

        if (
            admission.patient_id === null ||
            admission.doctor_id === null
        ) {

            await client.query("ROLLBACK");

            return { status: "MISSING_REQUIRED_RELATIONS" };
        }

        // 4. Record discharge timestamp
        // Triggers automatically handle:
        // - trg_icu_validation (BEFORE UPDATE)
        // - trg_admission_update (decrements icu_room.busy_beds)
        // - trg_icu_payment -> trg_payment_discount (creates discounted ICU_ADMISSION payment)
        await client.query(`
            UPDATE icu_admission
            SET discharge_time = LOCALTIMESTAMP
            WHERE admit_id = $1
              AND discharge_time IS NULL
        `, [admitId]);

        // 5. Fetch updated admission details and the payment generated by trg_icu_payment
        const updatedResult = await client.query(`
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

                ia.discharge_time IS NULL AS is_active,

                GREATEST(
                    1,
                    CEIL(
                        EXTRACT(EPOCH FROM (
                            ia.discharge_time - ia.admit_time
                        )) / 86400
                    )
                )::INT AS billable_days,

                (
                    SELECT JSON_BUILD_OBJECT(
                        'payment_id', pay.payment_id,
                        'type', pay.type,
                        'paid_amount', pay.price,
                        'date', TO_CHAR(pay.date, 'YYYY-MM-DD')
                    )
                    FROM payment pay
                    WHERE pay.payment_id = CURRVAL(
                        pg_get_serial_sequence('payment', 'payment_id')
                    )
                ) AS payment

            FROM icu_admission ia

            LEFT JOIN users pu
                ON ia.patient_id = pu.user_id

            LEFT JOIN users du
                ON ia.doctor_id = du.user_id

            LEFT JOIN icu_room ir
                ON ia.room_id = ir.room_id

            WHERE ia.admit_id = $1
        `, [admitId]);

        await client.query("COMMIT");

        return {
            status: "OK",
            data: updatedResult.rows[0]
        };

    } catch (error) {

        await client.query("ROLLBACK");

        if (
            error.code === "40P01" ||
            error.code === "40001"
        ) {

            return { status: "CONCURRENT_UPDATE" };
        }

        if (error.code === "23514") {

            return { status: "INVALID_DISCHARGE_TIME" };
        }

        if (error.code === "P0001") {

            if (error.message?.includes("Invalid ICU bed occupancy")) {

                return { status: "INVALID_BED_OCCUPANCY" };
            }

            if (error.message?.includes("Admission requires a patient, room and doctor")) {

                return { status: "MISSING_REQUIRED_RELATIONS" };
            }

            if (error.message?.includes("Discharge time cannot be changed")) {

                return { status: "ALREADY_DISCHARGED" };
            }

            if (error.message?.includes("Patient not found")) {

                return { status: "PATIENT_NOT_FOUND" };
            }
        }

        throw error;

    } finally {

        client.release();
    }
};

// Get All Vital Sign Reading Times for an Admission in Nurse's Assigned ICU Room
export const getNurseAdmissionVitalSigns = async (nurseId, admitId) => {

    // 1. Verify nurse and check assigned room
    const nurseResult = await pool.query(`
        SELECT
            n.nurse_id,
            n.room_id
        FROM users u
        JOIN nurse n
            ON u.user_id = n.nurse_id
        WHERE u.user_id = $1
          AND u.role = 'nurse'
    `, [nurseId]);

    if (nurseResult.rowCount === 0) {

        return { status: "NURSE_NOT_FOUND" };
    }

    const { room_id: nurseRoomId } = nurseResult.rows[0];

    if (nurseRoomId === null) {

        return { status: "NO_ROOM_ASSIGNED" };
    }

    // 2. Verify admission exists and belongs to the nurse's assigned room
    const admissionResult = await pool.query(`
        SELECT
            admit_id,
            room_id
        FROM icu_admission
        WHERE admit_id = $1
    `, [admitId]);

    if (admissionResult.rowCount === 0) {

        return { status: "ADMISSION_NOT_FOUND" };
    }

    if (admissionResult.rows[0].room_id !== nurseRoomId) {

        return { status: "WRONG_ROOM" };
    }

    // 3. Retrieve all vital sign reading timestamps for this admission
    const result = await pool.query(`
        SELECT
            v.admit_id,

            TO_CHAR(
                v.reading_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS reading_time

        FROM vital_sign_log v

        WHERE v.admit_id = $1

        ORDER BY v.reading_time DESC
    `, [admitId]);

    return {
        status: "OK",
        data: result.rows
    };
};

// Get Specific Vital Sign Reading Details for an Admission in Nurse's Assigned ICU Room
export const getNurseAdmissionVitalSignDetails = async (
    nurseId,
    admitId,
    readingTime
) => {

    // 1. Verify nurse and check assigned room
    const nurseResult = await pool.query(`
        SELECT
            n.nurse_id,
            n.room_id
        FROM users u
        JOIN nurse n
            ON u.user_id = n.nurse_id
        WHERE u.user_id = $1
          AND u.role = 'nurse'
    `, [nurseId]);

    if (nurseResult.rowCount === 0) {

        return { status: "NURSE_NOT_FOUND" };
    }

    const { room_id: nurseRoomId } = nurseResult.rows[0];

    if (nurseRoomId === null) {

        return { status: "NO_ROOM_ASSIGNED" };
    }

    // 2. Verify admission exists and belongs to the nurse's assigned room
    const admissionResult = await pool.query(`
        SELECT
            admit_id,
            room_id
        FROM icu_admission
        WHERE admit_id = $1
    `, [admitId]);

    if (admissionResult.rowCount === 0) {

        return { status: "ADMISSION_NOT_FOUND" };
    }

    if (admissionResult.rows[0].room_id !== nurseRoomId) {

        return { status: "WRONG_ROOM" };
    }

    // 3. Retrieve specific vital sign reading details
    const result = await pool.query(`
        SELECT
            v.admit_id,

            TO_CHAR(
                v.reading_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS reading_time,

            v.blood_pressure,
            v.heart_rate,
            v.oxygen_saturation,
            v.temperature,

            v.nurse_id,

            CASE
                WHEN nu.user_id IS NOT NULL
                THEN CONCAT(nu.fname, ' ', nu.lname)
                ELSE NULL
            END AS nurse_name

        FROM vital_sign_log v

        LEFT JOIN users nu
            ON v.nurse_id = nu.user_id

        WHERE v.admit_id = $1
          AND v.reading_time = $2::TIMESTAMP
    `, [admitId, readingTime]);

    if (result.rowCount === 0) {

        return { status: "READING_NOT_FOUND" };
    }

    return {
        status: "OK",
        data: result.rows[0]
    };
};

// Record New Vital Sign Reading for an Active Admission in Nurse's Assigned ICU Room
export const createNurseAdmissionVitalSign = async (
    nurseId,
    admitId,
    data
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        // 1. Verify nurse and check assigned room
        const nurseResult = await client.query(`
            SELECT
                n.nurse_id,
                n.room_id,
                CONCAT(u.fname, ' ', u.lname) AS nurse_name
            FROM users u
            JOIN nurse n
                ON u.user_id = n.nurse_id
            WHERE u.user_id = $1
              AND u.role = 'nurse'
            FOR SHARE OF n
        `, [nurseId]);

        if (nurseResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "NURSE_NOT_FOUND" };
        }

        const {
            room_id: nurseRoomId,
            nurse_name: nurseName
        } = nurseResult.rows[0];

        if (nurseRoomId === null) {

            await client.query("ROLLBACK");

            return { status: "NO_ROOM_ASSIGNED" };
        }

        // 2. Lock admission row to verify ownership and active status
        const admissionResult = await client.query(`
            SELECT
                admit_id,
                room_id,
                discharge_time
            FROM icu_admission
            WHERE admit_id = $1
            FOR SHARE
        `, [admitId]);

        if (admissionResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "ADMISSION_NOT_FOUND" };
        }

        const admission = admissionResult.rows[0];

        if (admission.room_id !== nurseRoomId) {

            await client.query("ROLLBACK");

            return { status: "WRONG_ROOM" };
        }

        if (admission.discharge_time !== null) {

            await client.query("ROLLBACK");

            return { status: "ALREADY_DISCHARGED" };
        }

        // 3. Insert new vital sign reading
        const insertResult = await client.query(`
            INSERT INTO vital_sign_log (
                admit_id,
                reading_time,
                blood_pressure,
                heart_rate,
                oxygen_saturation,
                temperature,
                nurse_id
            )
            VALUES (
                $1,
                LOCALTIMESTAMP,
                $2,
                $3,
                $4,
                $5,
                $6
            )
            RETURNING
                admit_id,

                TO_CHAR(
                    reading_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS reading_time,

                blood_pressure,
                heart_rate,
                oxygen_saturation,
                temperature,
                nurse_id
        `, [
            admitId,
            data.blood_pressure ?? null,
            data.heart_rate ?? null,
            data.oxygen_saturation ?? null,
            data.temperature ?? null,
            nurseId
        ]);

        await client.query("COMMIT");

        return {
            status: "CREATED",
            data: {
                ...insertResult.rows[0],
                nurse_name: nurseName
            }
        };

    } catch (error) {

        await client.query("ROLLBACK");

        if (
            error.code === "40P01" ||
            error.code === "40001"
        ) {

            return { status: "CONCURRENT_UPDATE" };
        }

        if (error.code === "23505") {

            return { status: "DUPLICATE_READING_TIME" };
        }

        if (
            error.code === "22001" ||
            error.code === "22003"
        ) {

            return { status: "INVALID_VITAL_SIGN_DATA" };
        }

        throw error;

    } finally {

        client.release();
    }
};

// Partially Update Nurse's Own Vital Sign Reading for an Active Admission
export const updateNurseAdmissionVitalSign = async (
    nurseId,
    admitId,
    readingTime,
    data
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        // 1. Verify nurse and check assigned room
        const nurseResult = await client.query(`
            SELECT
                n.nurse_id,
                n.room_id,
                CONCAT(u.fname, ' ', u.lname) AS nurse_name
            FROM users u
            JOIN nurse n
                ON u.user_id = n.nurse_id
            WHERE u.user_id = $1
              AND u.role = 'nurse'
            FOR SHARE OF n
        `, [nurseId]);

        if (nurseResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "NURSE_NOT_FOUND" };
        }

        const {
            room_id: nurseRoomId,
            nurse_name: nurseName
        } = nurseResult.rows[0];

        if (nurseRoomId === null) {

            await client.query("ROLLBACK");

            return { status: "NO_ROOM_ASSIGNED" };
        }

        // 2. Lock admission row to verify room ownership and active status
        const admissionResult = await client.query(`
            SELECT
                admit_id,
                room_id,
                discharge_time
            FROM icu_admission
            WHERE admit_id = $1
            FOR SHARE
        `, [admitId]);

        if (admissionResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "ADMISSION_NOT_FOUND" };
        }

        const admission = admissionResult.rows[0];

        if (admission.room_id !== nurseRoomId) {

            await client.query("ROLLBACK");

            return { status: "WRONG_ROOM" };
        }

        if (admission.discharge_time !== null) {

            await client.query("ROLLBACK");

            return { status: "ALREADY_DISCHARGED" };
        }

        // 3. Lock the target vital sign reading and verify ownership
        const existingResult = await client.query(`
            SELECT
                blood_pressure,
                heart_rate,
                oxygen_saturation,
                temperature,
                nurse_id
            FROM vital_sign_log
            WHERE admit_id = $1
              AND reading_time = $2::TIMESTAMP
            FOR UPDATE
        `, [admitId, readingTime]);

        if (existingResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "READING_NOT_FOUND" };
        }

        const existing = existingResult.rows[0];

        if (existing.nurse_id !== nurseId) {

            await client.query("ROLLBACK");

            return { status: "NOT_OWN_READING" };
        }

        // 4. Merge partial update and ensure at least one measurement remains non-null
        const nextBloodPressure =
            data.blood_pressure !== undefined
                ? data.blood_pressure
                : existing.blood_pressure;

        const nextHeartRate =
            data.heart_rate !== undefined
                ? data.heart_rate
                : existing.heart_rate;

        const nextOxygenSaturation =
            data.oxygen_saturation !== undefined
                ? data.oxygen_saturation
                : existing.oxygen_saturation;

        const nextTemperature =
            data.temperature !== undefined
                ? data.temperature
                : existing.temperature;

        if (
            nextBloodPressure === null &&
            nextHeartRate === null &&
            nextOxygenSaturation === null &&
            nextTemperature === null
        ) {

            await client.query("ROLLBACK");

            return { status: "EMPTY_READING" };
        }

        // 5. Persist updated vital sign reading
        const updateResult = await client.query(`
            UPDATE vital_sign_log
            SET
                blood_pressure    = $3,
                heart_rate        = $4,
                oxygen_saturation = $5,
                temperature       = $6
            WHERE admit_id = $1
              AND reading_time = $2::TIMESTAMP
              AND nurse_id = $7
            RETURNING
                admit_id,

                TO_CHAR(
                    reading_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS reading_time,

                blood_pressure,
                heart_rate,
                oxygen_saturation,
                temperature,
                nurse_id
        `, [
            admitId,
            readingTime,
            nextBloodPressure,
            nextHeartRate,
            nextOxygenSaturation,
            nextTemperature,
            nurseId
        ]);

        if (updateResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "READING_NOT_FOUND" };
        }

        await client.query("COMMIT");

        return {
            status: "UPDATED",
            data: {
                ...updateResult.rows[0],
                nurse_name: nurseName
            }
        };

    } catch (error) {

        await client.query("ROLLBACK");

        if (
            error.code === "40P01" ||
            error.code === "40001"
        ) {

            return { status: "CONCURRENT_UPDATE" };
        }

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            return { status: "INVALID_READING_TIME" };
        }

        if (
            error.code === "22001" ||
            error.code === "22003"
        ) {

            return { status: "INVALID_VITAL_SIGN_DATA" };
        }

        throw error;

    } finally {

        client.release();
    }
};