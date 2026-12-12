import pool from "../../config/database.js";

// Get All Sessions
export const getAllSessions = async () => {

    const query = `
        WITH payment_totals AS (

            SELECT
                patient_id,
                COUNT(*) AS payment_count,
                SUM(price) AS total_paid

            FROM payment

            GROUP BY patient_id
        ),

        loyalty_rewards AS (

            SELECT
                patient_id,
                COUNT(*) AS used_rewards

            FROM discount

            WHERE type = 'LOYALTY'

            GROUP BY patient_id
        ),

        session_details AS (

            SELECT
                s.doctor_id,

                CONCAT(u.fname, ' ', u.lname)
                    AS doctor_name,

                dep.department_id,

                dep.name AS department_name,

                s.is_booked,

                s.start_time > LOCALTIMESTAMP AS is_future,

                TO_CHAR(
                    s.start_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS start_time,

                TO_CHAR(
                    s.end_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS end_time,

                dep.price,

                sb.is_paid,

                sb.patient_id,

                CASE
                    WHEN sb.patient_id IS NOT NULL
                    THEN CONCAT(pu.fname, ' ', pu.lname)
                    ELSE NULL
                END AS patient_name,

                CASE

                    WHEN s.is_booked = FALSE
                        OR sb.is_paid IS DISTINCT FROM FALSE
                        OR dep.price IS NULL
                    THEN NULL

                    ELSE COALESCE(i.coverage_percent, 0)

                END AS insurance_percent,

                CASE

                    WHEN s.is_booked = FALSE
                        OR sb.is_paid IS DISTINCT FROM FALSE
                        OR dep.price IS NULL
                    THEN NULL

                    WHEN COALESCE(pt.payment_count, 0) = 0
                    THEN 'FIRST_PAYMENT'::discount_type

                    WHEN FLOOR(
                        COALESCE(pt.total_paid, 0) / 10000
                    ) > COALESCE(lr.used_rewards, 0)
                    THEN 'LOYALTY'::discount_type

                    ELSE NULL

                END AS eligible_discount

            FROM dr_session s

            JOIN doctor d
                ON s.doctor_id = d.doctor_id

            JOIN users u
                ON d.doctor_id = u.user_id

            LEFT JOIN department dep
                ON d.department_id = dep.department_id

            LEFT JOIN session_booking sb
                ON s.doctor_id = sb.doctor_id
                AND s.start_time = sb.start_time

            LEFT JOIN users pu
                ON sb.patient_id = pu.user_id

            LEFT JOIN payment_totals pt
                ON sb.patient_id = pt.patient_id

            LEFT JOIN loyalty_rewards lr
                ON sb.patient_id = lr.patient_id

            LEFT JOIN patient_insurance pi
                ON sb.patient_id = pi.patient_id

            LEFT JOIN insurance i
                ON pi.insurance_id = i.insurance_id

            -- Return all unbooked sessions
            -- and all booked unpaid sessions

            WHERE
                s.is_booked = FALSE
                OR
                (
                    s.is_booked = TRUE
                    AND sb.is_paid = FALSE
                )
        ),

        session_prices AS (

            SELECT
                sd.*,

                CASE

                    WHEN sd.is_booked = FALSE
                        OR sd.is_paid IS DISTINCT FROM FALSE
                        OR sd.price IS NULL
                    THEN NULL

                    WHEN sd.eligible_discount IS NULL
                    THEN 0

                    ELSE ds.percent

                END AS reward_discount_percent

            FROM session_details sd

            LEFT JOIN discount_settings ds
                ON sd.eligible_discount = ds.type
        ),

        combined_discounts AS (

            SELECT
                sp.*,

                100 * (
                    1 -
                    (
                        (1 - reward_discount_percent / 100)
                        *
                        (1 - insurance_percent / 100)
                    )
                ) AS discount_percent

            FROM session_prices sp
        )

        SELECT
            doctor_id,
            doctor_name,
            department_id,
            department_name,
            is_booked,
            is_future,
            start_time,
            end_time,
            price,
            is_paid,
            patient_id,
            patient_name,

            CASE
                WHEN reward_discount_percent > 0
                THEN eligible_discount
                ELSE NULL
            END AS discount_type,

            reward_discount_percent,

            insurance_percent,

            discount_percent,

            price - ROUND(
                price * (1 - discount_percent / 100),
                2
            ) AS discount_amount,

            ROUND(
                price * (1 - discount_percent / 100),
                2
            ) AS final_price

        FROM combined_discounts

        ORDER BY
            start_time DESC,
            doctor_id ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};

// Create Session
export const createSession = async (data) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Check and lock doctor

        const doctorResult = await client.query(`
            SELECT
                doctor_id,
                department_id,
                clinic_id
            FROM doctor
            WHERE doctor_id = $1
            FOR UPDATE
        `, [data.doctor_id]);


        if (doctorResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "DOCTOR_NOT_FOUND";
        }


        const doctor = doctorResult.rows[0];


        // Check department assignment

        if (doctor.department_id === null) {

            await client.query("ROLLBACK");

            return "NO_DEPARTMENT";
        }


        // Check clinic assignment

        if (doctor.clinic_id === null) {

            await client.query("ROLLBACK");

            return "NO_CLINIC";
        }


        // Validate session times

        const timeResult = await client.query(`
            SELECT
                $2::TIMESTAMP > $1::TIMESTAMP
                    AS valid_duration,

                $1::TIMESTAMP > LOCALTIMESTAMP
                    AS is_future
        `, [
            data.start_time,
            data.end_time
        ]);


        if (!timeResult.rows[0].valid_duration) {

            await client.query("ROLLBACK");

            return "INVALID_DURATION";
        }


        if (!timeResult.rows[0].is_future) {

            await client.query("ROLLBACK");

            return "START_TIME_IN_PAST";
        }


        // Check overlapping sessions

        const overlapResult = await client.query(`
            SELECT 1
            FROM dr_session
            WHERE doctor_id = $1
              AND start_time < $3::TIMESTAMP
              AND end_time > $2::TIMESTAMP
            LIMIT 1
        `, [
            data.doctor_id,
            data.start_time,
            data.end_time
        ]);


        if (overlapResult.rowCount > 0) {

            await client.query("ROLLBACK");

            return "SESSION_OVERLAP";
        }


        // Create session

        await client.query(`
            INSERT INTO dr_session (
                doctor_id,
                start_time,
                end_time
            )
            VALUES (
                $1,
                $2::TIMESTAMP,
                $3::TIMESTAMP
            )
        `, [
            data.doctor_id,
            data.start_time,
            data.end_time
        ]);


        await client.query("COMMIT");

        return "CREATED";

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};

// Update Session
export const updateSession = async (
    doctorId,
    oldStartTime,
    data
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Lock doctor

        const doctorResult = await client.query(`
            SELECT
                doctor_id,
                department_id,
                clinic_id
            FROM doctor
            WHERE doctor_id = $1
            FOR UPDATE
        `, [doctorId]);


        if (doctorResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "DOCTOR_NOT_FOUND";
        }


        // Check and lock existing session

        const sessionResult = await client.query(`
            SELECT
                is_booked,

                TO_CHAR(
                    start_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS start_time,

                TO_CHAR(
                    end_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS end_time,

                start_time > LOCALTIMESTAMP
                    AS has_not_started

            FROM dr_session

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP

            FOR UPDATE
        `, [
            doctorId,
            oldStartTime
        ]);


        if (sessionResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "SESSION_NOT_FOUND";
        }


        const session = sessionResult.rows[0];


        // Reject booked sessions

        if (session.is_booked) {

            await client.query("ROLLBACK");

            return "SESSION_BOOKED";
        }


        // Reject started or ended sessions

        if (!session.has_not_started) {

            await client.query("ROLLBACK");

            return "SESSION_ALREADY_STARTED";
        }


        // Check related records

        const relatedResult = await client.query(`
            SELECT

                EXISTS (
                    SELECT 1
                    FROM session_booking
                    WHERE doctor_id = $1
                      AND start_time = $2::TIMESTAMP
                ) AS has_booking,

                EXISTS (
                    SELECT 1
                    FROM prescription
                    WHERE dr_id = $1
                      AND start_time = $2::TIMESTAMP
                ) AS has_prescription
        `, [
            doctorId,
            oldStartTime
        ]);


        if (relatedResult.rows[0].has_booking) {

            await client.query("ROLLBACK");

            return "SESSION_BOOKED";
        }


        if (relatedResult.rows[0].has_prescription) {

            await client.query("ROLLBACK");

            return "SESSION_HAS_PRESCRIPTION";
        }


        // Check doctor eligibility

        const doctor = doctorResult.rows[0];


        if (doctor.department_id === null) {

            await client.query("ROLLBACK");

            return "NO_DEPARTMENT";
        }


        if (doctor.clinic_id === null) {

            await client.query("ROLLBACK");

            return "NO_CLINIC";
        }


        // Determine final session times

        const newStartTime =
            data.start_time ?? session.start_time;

        const newEndTime =
            data.end_time ?? session.end_time;


        // Validate final session times

        const timeResult = await client.query(`
            SELECT

                $2::TIMESTAMP > $1::TIMESTAMP
                    AS valid_duration,

                $1::TIMESTAMP > LOCALTIMESTAMP
                    AS is_future
        `, [
            newStartTime,
            newEndTime
        ]);


        if (!timeResult.rows[0].valid_duration) {

            await client.query("ROLLBACK");

            return "INVALID_DURATION";
        }


        if (!timeResult.rows[0].is_future) {

            await client.query("ROLLBACK");

            return "START_TIME_IN_PAST";
        }


        // Check overlap with other sessions

        const overlapResult = await client.query(`
            SELECT 1
            FROM dr_session

            WHERE doctor_id = $1

              AND start_time <> $2::TIMESTAMP

              AND start_time < $4::TIMESTAMP

              AND end_time > $3::TIMESTAMP

            LIMIT 1
        `, [
            doctorId,
            oldStartTime,
            newStartTime,
            newEndTime
        ]);


        if (overlapResult.rowCount > 0) {

            await client.query("ROLLBACK");

            return "SESSION_OVERLAP";
        }


        // Update session

        await client.query(`
            UPDATE dr_session

            SET
                start_time = $3::TIMESTAMP,
                end_time = $4::TIMESTAMP

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP
        `, [
            doctorId,
            oldStartTime,
            newStartTime,
            newEndTime
        ]);


        await client.query("COMMIT");

        return "UPDATED";

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};

// Delete Session
export const deleteSession = async (
    doctorId,
    startTime
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Lock doctor

        const doctorResult = await client.query(`
            SELECT doctor_id

            FROM doctor

            WHERE doctor_id = $1

            FOR UPDATE
        `, [doctorId]);


        if (doctorResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "DOCTOR_NOT_FOUND";
        }


        // Check and lock session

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


        if (sessionResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "SESSION_NOT_FOUND";
        }


        const session = sessionResult.rows[0];


        // Reject booked sessions

        if (session.is_booked) {

            await client.query("ROLLBACK");

            return "SESSION_BOOKED";
        }


        // Check related records

        const relatedResult = await client.query(`
            SELECT

                EXISTS (
                    SELECT 1
                    FROM session_booking
                    WHERE doctor_id = $1
                      AND start_time = $2::TIMESTAMP
                ) AS has_booking,

                EXISTS (
                    SELECT 1
                    FROM prescription
                    WHERE dr_id = $1
                      AND start_time = $2::TIMESTAMP
                ) AS has_prescription
        `, [
            doctorId,
            startTime
        ]);


        if (relatedResult.rows[0].has_booking) {

            await client.query("ROLLBACK");

            return "SESSION_BOOKED";
        }


        if (relatedResult.rows[0].has_prescription) {

            await client.query("ROLLBACK");

            return "SESSION_HAS_PRESCRIPTION";
        }


        // Delete session

        await client.query(`
            DELETE FROM dr_session

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP
        `, [
            doctorId,
            startTime
        ]);


        await client.query("COMMIT");

        return "DELETED";

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};


// Pay Session
export const paySession = async (
    doctorId,
    startTime
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Check and lock doctor

        const doctorResult = await client.query(`
            SELECT
                doctor_id,
                department_id

            FROM doctor

            WHERE doctor_id = $1

            FOR UPDATE
        `, [doctorId]);


        if (doctorResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "DOCTOR_NOT_FOUND" };
        }


        const doctor = doctorResult.rows[0];


        // Check and lock session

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


        if (sessionResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "SESSION_NOT_FOUND" };
        }


        if (!sessionResult.rows[0].is_booked) {

            await client.query("ROLLBACK");

            return { status: "SESSION_NOT_BOOKED" };
        }


        // Check and lock booking

        const bookingResult = await client.query(`
            SELECT
                patient_id,
                is_paid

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

            return { status: "BOOKING_NOT_FOUND" };
        }


        const booking = bookingResult.rows[0];


        // Prevent duplicate payments

        if (booking.is_paid) {

            await client.query("ROLLBACK");

            return { status: "ALREADY_PAID" };
        }


        // Check doctor department

        if (doctor.department_id === null) {

            await client.query("ROLLBACK");

            return { status: "NO_DEPARTMENT" };
        }


        // Get and lock current department price

        const departmentResult = await client.query(`
            SELECT price

            FROM department

            WHERE department_id = $1

            FOR SHARE
        `, [doctor.department_id]);


        if (departmentResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "NO_DEPARTMENT" };
        }


        const price = departmentResult.rows[0].price;


        // Check and lock patient
        // Serialize payments for the same patient

        const patientResult = await client.query(`
            SELECT patient_id

            FROM patient

            WHERE patient_id = $1

            FOR UPDATE
        `, [booking.patient_id]);


        if (patientResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "PATIENT_NOT_FOUND" };
        }


        // Lock reward discount settings

        await client.query(`
            SELECT
                type,
                percent

            FROM discount_settings

            ORDER BY type

            FOR SHARE
        `);


        // Check and lock patient insurance assignment

        const patientInsuranceResult = await client.query(`
            SELECT insurance_id

            FROM patient_insurance

            WHERE patient_id = $1

            FOR SHARE
        `, [booking.patient_id]);


        let insurancePercent = 0;


        // Get and lock insurance coverage

        if (patientInsuranceResult.rowCount > 0) {

            const insuranceId =
                patientInsuranceResult.rows[0].insurance_id;


            const insuranceResult = await client.query(`
                SELECT coverage_percent

                FROM insurance

                WHERE insurance_id = $1

                FOR SHARE
            `, [insuranceId]);


            if (insuranceResult.rowCount === 0) {

                await client.query("ROLLBACK");

                return { status: "DISCOUNT_UNAVAILABLE" };
            }


            insurancePercent =
                insuranceResult.rows[0].coverage_percent;
        }


        // Calculate current payment discounts

        const discountResult = await client.query(`
            WITH payment_totals AS (

                SELECT
                    COUNT(*) AS payment_count,

                    COALESCE(
                        SUM(price),
                        0
                    ) AS total_paid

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

            eligible_reward AS (

                SELECT

                    CASE

                        WHEN pt.payment_count = 0
                        THEN 'FIRST_PAYMENT'::discount_type

                        WHEN FLOOR(
                            pt.total_paid / 10000
                        ) > lr.used_rewards
                        THEN 'LOYALTY'::discount_type

                        ELSE NULL

                    END AS eligible_discount

                FROM payment_totals pt

                CROSS JOIN loyalty_rewards lr
            ),

            reward_details AS (

                SELECT
                    er.eligible_discount,

                    CASE

                        WHEN er.eligible_discount IS NULL
                        THEN 0::NUMERIC

                        ELSE ds.percent

                    END AS reward_discount_percent,

                    $2::NUMERIC AS insurance_percent

                FROM eligible_reward er

                LEFT JOIN discount_settings ds
                    ON er.eligible_discount = ds.type
            ),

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
            )

            SELECT

                CASE

                    WHEN reward_discount_percent > 0
                    THEN eligible_discount

                    ELSE NULL

                END AS discount_type,

                reward_discount_percent,

                insurance_percent,

                discount_percent,

                ROUND(
                    $3::NUMERIC *
                    (1 - discount_percent / 100),
                    2
                ) AS final_price

            FROM combined_discounts

        `, [
            booking.patient_id,
            insurancePercent,
            price
        ]);


        const discount = discountResult.rows[0];


        // Validate discount calculation

        if (
            !discount ||
            discount.discount_percent === null ||
            discount.final_price === null
        ) {

            await client.query("ROLLBACK");

            return { status: "DISCOUNT_UNAVAILABLE" };
        }


        // Mark booking as paid

        await client.query(`
            UPDATE session_booking

            SET is_paid = TRUE

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP
              AND is_paid = FALSE
        `, [
            doctorId,
            startTime
        ]);


        // Record payment
        // Submit original price before discounts
        // Discount trigger applies discounts automatically

        const paymentResult = await client.query(`
            INSERT INTO payment (
                patient_id,
                price,
                type
            )

            VALUES (
                $1,
                $2,
                'SESSION'
            )

            RETURNING
                payment_id,
                patient_id,
                price,
                type,
                date::TEXT AS date
        `, [
            booking.patient_id,
            price
        ]);


        const payment = paymentResult.rows[0];


        // Ensure the recorded payment matches
        // the calculated payment amount

        if (
            Number(payment.price) !==
            Number(discount.final_price)
        ) {

            throw new Error(
                "Payment discount calculation mismatch"
            );
        }


        await client.query("COMMIT");


        return {

            status: "PAID",

            data: {
                payment_id: payment.payment_id,

                patient_id: payment.patient_id,

                original_price: Number(price),

                discount_type: discount.discount_type,

                reward_discount_percent: Number(
                    discount.reward_discount_percent
                ),

                insurance_percent: Number(
                    discount.insurance_percent
                ),

                discount_percent: Number(
                    discount.discount_percent
                ),

                discount_amount: Number(
                    (Number(price) - Number(payment.price))
                        .toFixed(2)
                ),

                paid_amount: Number(payment.price),

                type: payment.type,

                date: payment.date,

                is_paid: true
            }
        };

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};

// Get Available Sessions for Patient
export const getAvailableSessions = async (patientId) => {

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
        )

        SELECT
            s.doctor_id,
            CONCAT(u.fname, ' ', u.lname) AS doctor_name,
            d.qualification AS doctor_qualification,
            u.gender AS doctor_gender,

            dep.department_id,
            dep.name AS department_name,

            c.clinic_id,
            c.room_num,
            c.floor,

            s.is_booked,

            TO_CHAR(
                s.start_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS start_time,

            TO_CHAR(
                s.end_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS end_time,

            dep.price,

            CASE
                WHEN dep.price IS NULL THEN NULL
                WHEN cd.reward_discount_percent > 0 THEN cd.eligible_discount
                ELSE NULL
            END AS discount_type,

            CASE
                WHEN dep.price IS NULL THEN NULL
                ELSE cd.reward_discount_percent
            END AS reward_discount_percent,

            CASE
                WHEN dep.price IS NULL THEN NULL
                ELSE cd.insurance_percent
            END AS insurance_percent,

            CASE
                WHEN dep.price IS NULL THEN NULL
                ELSE cd.discount_percent
            END AS discount_percent,

            CASE
                WHEN dep.price IS NULL THEN NULL
                ELSE dep.price - ROUND(
                    dep.price * (1 - cd.discount_percent / 100),
                    2
                )
            END AS discount_amount,

            CASE
                WHEN dep.price IS NULL THEN NULL
                ELSE ROUND(
                    dep.price * (1 - cd.discount_percent / 100),
                    2
                )
            END AS final_price

        FROM dr_session s

        JOIN doctor d
            ON s.doctor_id = d.doctor_id

        JOIN users u
            ON d.doctor_id = u.user_id

        LEFT JOIN department dep
            ON d.department_id = dep.department_id

        LEFT JOIN clinic c
            ON d.clinic_id = c.clinic_id

        CROSS JOIN combined_discount cd

        WHERE s.is_booked = FALSE
          AND s.start_time > LOCALTIMESTAMP
          AND NOT EXISTS (
              SELECT 1
              FROM session_booking sb
              WHERE sb.doctor_id = s.doctor_id
                AND sb.start_time = s.start_time
          )

        ORDER BY
            s.start_time ASC,
            s.doctor_id ASC
    `;

    const result = await pool.query(query, [patientId]);

    return {
        status: "OK",
        data: result.rows
    };
};

// Get Patient Booked Sessions
export const getPatientSessions = async (patientId) => {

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
        )

        SELECT
            s.doctor_id,
            CONCAT(u.fname, ' ', u.lname) AS doctor_name,
            d.qualification AS doctor_qualification,
            u.gender AS doctor_gender,

            dep.department_id,
            dep.name AS department_name,

            c.clinic_id,
            c.room_num,
            c.floor,

            TO_CHAR(
                s.start_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS start_time,

            TO_CHAR(
                s.end_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS end_time,

            s.start_time > LOCALTIMESTAMP AS is_future,

            sb.is_paid,
            sb.rate,
            sb.comment,

            pr.prescription_id,

            dep.price,

            CASE
                WHEN sb.is_paid = TRUE OR dep.price IS NULL THEN NULL
                WHEN cd.reward_discount_percent > 0 THEN cd.eligible_discount
                ELSE NULL
            END AS discount_type,

            CASE
                WHEN sb.is_paid = TRUE OR dep.price IS NULL THEN NULL
                ELSE cd.reward_discount_percent
            END AS reward_discount_percent,

            CASE
                WHEN sb.is_paid = TRUE OR dep.price IS NULL THEN NULL
                ELSE cd.insurance_percent
            END AS insurance_percent,

            CASE
                WHEN sb.is_paid = TRUE OR dep.price IS NULL THEN NULL
                ELSE cd.discount_percent
            END AS discount_percent,

            CASE
                WHEN sb.is_paid = TRUE OR dep.price IS NULL THEN NULL
                ELSE dep.price - ROUND(
                    dep.price * (1 - cd.discount_percent / 100),
                    2
                )
            END AS discount_amount,

            CASE
                WHEN sb.is_paid = TRUE OR dep.price IS NULL THEN NULL
                ELSE ROUND(
                    dep.price * (1 - cd.discount_percent / 100),
                    2
                )
            END AS final_price

        FROM session_booking sb

        JOIN dr_session s
            ON sb.doctor_id = s.doctor_id
           AND sb.start_time = s.start_time

        JOIN doctor d
            ON s.doctor_id = d.doctor_id

        JOIN users u
            ON d.doctor_id = u.user_id

        LEFT JOIN department dep
            ON d.department_id = dep.department_id

        LEFT JOIN clinic c
            ON d.clinic_id = c.clinic_id

        LEFT JOIN prescription pr
            ON s.doctor_id = pr.dr_id
           AND s.start_time = pr.start_time

        CROSS JOIN combined_discount cd

        WHERE sb.patient_id = $1

        ORDER BY
            s.start_time DESC,
            s.doctor_id ASC
    `;

    const result = await pool.query(query, [patientId]);

    return {
        status: "OK",
        data: result.rows
    };
};

// Book Normal Session
export const bookSession = async (
    patientId,
    doctorId,
    startTime
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Check and lock doctor

        const doctorResult = await client.query(`
            SELECT
                doctor_id,
                department_id,
                clinic_id

            FROM doctor

            WHERE doctor_id = $1

            FOR UPDATE
        `, [doctorId]);


        if (doctorResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "DOCTOR_NOT_FOUND" };
        }


        const doctor = doctorResult.rows[0];


        if (doctor.department_id === null) {

            await client.query("ROLLBACK");

            return { status: "NO_DEPARTMENT" };
        }


        if (doctor.clinic_id === null) {

            await client.query("ROLLBACK");

            return { status: "NO_CLINIC" };
        }


        // Check and lock session

        const sessionResult = await client.query(`
            SELECT
                is_booked,

                start_time > LOCALTIMESTAMP
                    AS is_future,

                TO_CHAR(
                    start_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS start_time,

                TO_CHAR(
                    end_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS end_time

            FROM dr_session

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP

            FOR UPDATE
        `, [
            doctorId,
            startTime
        ]);


        if (sessionResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "SESSION_NOT_FOUND" };
        }


        const session = sessionResult.rows[0];


        if (session.is_booked) {

            await client.query("ROLLBACK");

            return { status: "SESSION_ALREADY_BOOKED" };
        }


        if (!session.is_future) {

            await client.query("ROLLBACK");

            return { status: "SESSION_ALREADY_STARTED" };
        }


        // Verify no existing booking row

        const existingBookingResult = await client.query(`
            SELECT 1
            FROM session_booking
            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP
            LIMIT 1
        `, [
            doctorId,
            startTime
        ]);


        if (existingBookingResult.rowCount > 0) {

            await client.query("ROLLBACK");

            return { status: "SESSION_ALREADY_BOOKED" };
        }


        // Check and lock patient
        // Serialize concurrent bookings for the same patient

        const patientResult = await client.query(`
            SELECT patient_id

            FROM patient

            WHERE patient_id = $1

            FOR UPDATE
        `, [patientId]);


        if (patientResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "PATIENT_NOT_FOUND" };
        }


        // Prevent patient from booking overlapping sessions

        const overlapResult = await client.query(`
            SELECT 1

            FROM session_booking sb

            JOIN dr_session s
                ON sb.doctor_id = s.doctor_id
               AND sb.start_time = s.start_time

            WHERE sb.patient_id = $1
              AND s.start_time < $3::TIMESTAMP
              AND s.end_time > $2::TIMESTAMP

            LIMIT 1
        `, [
            patientId,
            session.start_time,
            session.end_time
        ]);


        if (overlapResult.rowCount > 0) {

            await client.query("ROLLBACK");

            return { status: "PATIENT_SESSION_OVERLAP" };
        }


        // Create session booking
        // trg_booking_insert automatically marks dr_session.is_booked = TRUE

        await client.query(`
            INSERT INTO session_booking (
                doctor_id,
                start_time,
                patient_id,
                is_paid
            )
            VALUES (
                $1,
                $2::TIMESTAMP,
                $3,
                FALSE
            )
        `, [
            doctorId,
            startTime,
            patientId
        ]);


        // Retrieve created booking details

        const bookingDetailsResult = await client.query(`
            SELECT
                s.doctor_id,
                CONCAT(u.fname, ' ', u.lname) AS doctor_name,
                dep.department_id,
                dep.name AS department_name,
                c.clinic_id,
                c.room_num,
                c.floor,

                TO_CHAR(
                    s.start_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS start_time,

                TO_CHAR(
                    s.end_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS end_time,

                sb.patient_id,
                sb.is_paid,
                dep.price

            FROM session_booking sb

            JOIN dr_session s
                ON sb.doctor_id = s.doctor_id
               AND sb.start_time = s.start_time

            JOIN doctor d
                ON s.doctor_id = d.doctor_id

            JOIN users u
                ON d.doctor_id = u.user_id

            LEFT JOIN department dep
                ON d.department_id = dep.department_id

            LEFT JOIN clinic c
                ON d.clinic_id = c.clinic_id

            WHERE sb.doctor_id = $1
              AND sb.start_time = $2::TIMESTAMP
        `, [
            doctorId,
            startTime
        ]);


        await client.query("COMMIT");

        return {
            status: "BOOKED",
            data: bookingDetailsResult.rows[0]
        };

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};

// Cancel Session Booking
export const cancelSessionBooking = async (
    patientId,
    doctorId,
    startTime
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Check and lock doctor

        const doctorResult = await client.query(`
            SELECT doctor_id
            FROM doctor
            WHERE doctor_id = $1
            FOR UPDATE
        `, [doctorId]);


        if (doctorResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "DOCTOR_NOT_FOUND";
        }


        // Check and lock session

        const sessionResult = await client.query(`
            SELECT
                is_booked,

                start_time > LOCALTIMESTAMP
                    AS has_not_started

            FROM dr_session

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP

            FOR UPDATE
        `, [
            doctorId,
            startTime
        ]);


        if (sessionResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "SESSION_NOT_FOUND";
        }


        const session = sessionResult.rows[0];


        // Check and lock booking

        const bookingResult = await client.query(`
            SELECT
                patient_id,
                is_paid

            FROM session_booking

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP

            FOR UPDATE
        `, [
            doctorId,
            startTime
        ]);


        if (
            !session.is_booked ||
            bookingResult.rowCount === 0
        ) {

            await client.query("ROLLBACK");

            return "BOOKING_NOT_FOUND";
        }


        const booking = bookingResult.rows[0];


        // Check and lock patient

        const patientResult = await client.query(`
            SELECT patient_id
            FROM patient
            WHERE patient_id = $1
            FOR UPDATE
        `, [patientId]);


        if (patientResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "PATIENT_NOT_FOUND";
        }


        // Ensure booking belongs to the authenticated patient

        if (booking.patient_id !== patientId) {

            await client.query("ROLLBACK");

            return "NOT_BOOKING_OWNER";
        }


        // Reject sessions that have already started

        if (!session.has_not_started) {

            await client.query("ROLLBACK");

            return "SESSION_ALREADY_STARTED";
        }


        // Reject already-paid sessions

        if (booking.is_paid) {

            await client.query("ROLLBACK");

            return "SESSION_ALREADY_PAID";
        }


        // Check linked prescription

        const prescriptionResult = await client.query(`
            SELECT 1
            FROM prescription
            WHERE dr_id = $1
              AND start_time = $2::TIMESTAMP
            LIMIT 1
        `, [
            doctorId,
            startTime
        ]);


        if (prescriptionResult.rowCount > 0) {

            await client.query("ROLLBACK");

            return "SESSION_HAS_PRESCRIPTION";
        }


        // Delete booking
        // trg_booking_delete automatically resets dr_session.is_booked = FALSE

        await client.query(`
            DELETE FROM session_booking

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP
              AND patient_id = $3
        `, [
            doctorId,
            startTime,
            patientId
        ]);


        await client.query("COMMIT");

        return "CANCELED";

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};

// Get Session Feedback
export const getSessionFeedback = async (
    patientId,
    doctorId,
    startTime
) => {

    const patientResult = await pool.query(`
        SELECT 1
        FROM patient
        WHERE patient_id = $1
    `, [patientId]);


    if (patientResult.rowCount === 0) {

        return { status: "PATIENT_NOT_FOUND" };
    }


    const doctorResult = await pool.query(`
        SELECT 1
        FROM doctor
        WHERE doctor_id = $1
    `, [doctorId]);


    if (doctorResult.rowCount === 0) {

        return { status: "DOCTOR_NOT_FOUND" };
    }


    const sessionResult = await pool.query(`
        SELECT 1
        FROM dr_session
        WHERE doctor_id = $1
          AND start_time = $2::TIMESTAMP
    `, [
        doctorId,
        startTime
    ]);


    if (sessionResult.rowCount === 0) {

        return { status: "SESSION_NOT_FOUND" };
    }


    const bookingResult = await pool.query(`
        SELECT
            sb.patient_id,
            s.doctor_id,
            CONCAT(u.fname, ' ', u.lname) AS doctor_name,
            d.qualification AS doctor_qualification,
            dep.department_id,
            dep.name AS department_name,

            TO_CHAR(
                s.start_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS start_time,

            TO_CHAR(
                s.end_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS end_time,

            sb.is_paid,
            sb.rate,
            sb.comment

        FROM session_booking sb

        JOIN dr_session s
            ON sb.doctor_id = s.doctor_id
           AND sb.start_time = s.start_time

        JOIN doctor d
            ON s.doctor_id = d.doctor_id

        JOIN users u
            ON d.doctor_id = u.user_id

        LEFT JOIN department dep
            ON d.department_id = dep.department_id

        WHERE sb.doctor_id = $1
          AND sb.start_time = $2::TIMESTAMP
    `, [
        doctorId,
        startTime
    ]);


    if (bookingResult.rowCount === 0) {

        return { status: "BOOKING_NOT_FOUND" };
    }


    const booking = bookingResult.rows[0];


    if (booking.patient_id !== patientId) {

        return { status: "NOT_BOOKING_OWNER" };
    }


    const {
        patient_id,
        ...feedbackData
    } = booking;


    return {
        status: "OK",
        data: feedbackData
    };
};

// Add Session Feedback
export const addSessionFeedback = async (
    patientId,
    doctorId,
    startTime,
    rate,
    comment
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Check and lock doctor

        const doctorResult = await client.query(`
            SELECT doctor_id
            FROM doctor
            WHERE doctor_id = $1
            FOR UPDATE
        `, [doctorId]);


        if (doctorResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "DOCTOR_NOT_FOUND" };
        }


        // Check and lock session

        const sessionResult = await client.query(`
            SELECT
                is_booked,

                end_time <= LOCALTIMESTAMP
                    AS has_ended

            FROM dr_session

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP

            FOR UPDATE
        `, [
            doctorId,
            startTime
        ]);


        if (sessionResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "SESSION_NOT_FOUND" };
        }


        const session = sessionResult.rows[0];


        // Check and lock booking

        const bookingResult = await client.query(`
            SELECT
                patient_id,
                rate,
                comment

            FROM session_booking

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP

            FOR UPDATE
        `, [
            doctorId,
            startTime
        ]);


        if (
            !session.is_booked ||
            bookingResult.rowCount === 0
        ) {

            await client.query("ROLLBACK");

            return { status: "BOOKING_NOT_FOUND" };
        }


        const booking = bookingResult.rows[0];


        // Check and lock patient

        const patientResult = await client.query(`
            SELECT patient_id
            FROM patient
            WHERE patient_id = $1
            FOR UPDATE
        `, [patientId]);


        if (patientResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "PATIENT_NOT_FOUND" };
        }


        // Ensure booking belongs to the authenticated patient

        if (booking.patient_id !== patientId) {

            await client.query("ROLLBACK");

            return { status: "NOT_BOOKING_OWNER" };
        }


        // Allow feedback only after the session has ended

        if (!session.has_ended) {

            await client.query("ROLLBACK");

            return { status: "SESSION_NOT_COMPLETED" };
        }


        // Prevent submitting feedback twice

        if (
            booking.rate !== null ||
            booking.comment !== null
        ) {

            await client.query("ROLLBACK");

            return { status: "FEEDBACK_ALREADY_EXISTS" };
        }


        // Save rating and comment

        await client.query(`
            UPDATE session_booking

            SET
                rate = $3,
                comment = $4

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP
              AND patient_id = $5
        `, [
            doctorId,
            startTime,
            rate,
            comment,
            patientId
        ]);


        // Retrieve updated feedback details

        const feedbackDetailsResult = await client.query(`
            SELECT
                s.doctor_id,
                CONCAT(u.fname, ' ', u.lname) AS doctor_name,
                d.qualification AS doctor_qualification,
                dep.department_id,
                dep.name AS department_name,

                TO_CHAR(
                    s.start_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS start_time,

                TO_CHAR(
                    s.end_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS end_time,

                sb.is_paid,
                sb.rate,
                sb.comment

            FROM session_booking sb

            JOIN dr_session s
                ON sb.doctor_id = s.doctor_id
               AND sb.start_time = s.start_time

            JOIN doctor d
                ON s.doctor_id = d.doctor_id

            JOIN users u
                ON d.doctor_id = u.user_id

            LEFT JOIN department dep
                ON d.department_id = dep.department_id

            WHERE sb.doctor_id = $1
              AND sb.start_time = $2::TIMESTAMP
        `, [
            doctorId,
            startTime
        ]);


        await client.query("COMMIT");

        return {
            status: "CREATED",
            data: feedbackDetailsResult.rows[0]
        };

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};

// Update Session Feedback
export const updateSessionFeedback = async (
    patientId,
    doctorId,
    startTime,
    rate,
    comment
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Check and lock doctor

        const doctorResult = await client.query(`
            SELECT doctor_id
            FROM doctor
            WHERE doctor_id = $1
            FOR UPDATE
        `, [doctorId]);


        if (doctorResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "DOCTOR_NOT_FOUND" };
        }


        // Check and lock session

        const sessionResult = await client.query(`
            SELECT
                is_booked,

                end_time <= LOCALTIMESTAMP
                    AS has_ended

            FROM dr_session

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP

            FOR UPDATE
        `, [
            doctorId,
            startTime
        ]);


        if (sessionResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "SESSION_NOT_FOUND" };
        }


        const session = sessionResult.rows[0];


        // Check and lock booking

        const bookingResult = await client.query(`
            SELECT
                patient_id,
                rate,
                comment

            FROM session_booking

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP

            FOR UPDATE
        `, [
            doctorId,
            startTime
        ]);


        if (
            !session.is_booked ||
            bookingResult.rowCount === 0
        ) {

            await client.query("ROLLBACK");

            return { status: "BOOKING_NOT_FOUND" };
        }


        const booking = bookingResult.rows[0];


        // Check and lock patient

        const patientResult = await client.query(`
            SELECT patient_id
            FROM patient
            WHERE patient_id = $1
            FOR UPDATE
        `, [patientId]);


        if (patientResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "PATIENT_NOT_FOUND" };
        }


        // Ensure booking belongs to the authenticated patient

        if (booking.patient_id !== patientId) {

            await client.query("ROLLBACK");

            return { status: "NOT_BOOKING_OWNER" };
        }


        // Allow feedback updates only after the session has ended

        if (!session.has_ended) {

            await client.query("ROLLBACK");

            return { status: "SESSION_NOT_COMPLETED" };
        }


        // Ensure feedback has already been submitted before updating

        if (
            booking.rate === null &&
            booking.comment === null
        ) {

            await client.query("ROLLBACK");

            return { status: "FEEDBACK_NOT_FOUND" };
        }


        const nextRate =
            rate !== undefined
                ? rate
                : booking.rate;

        const nextComment =
            comment !== undefined
                ? comment
                : booking.comment;


        // Update rating and/or comment

        await client.query(`
            UPDATE session_booking

            SET
                rate = $3,
                comment = $4

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP
              AND patient_id = $5
        `, [
            doctorId,
            startTime,
            nextRate,
            nextComment,
            patientId
        ]);


        // Retrieve updated feedback details

        const feedbackDetailsResult = await client.query(`
            SELECT
                s.doctor_id,
                CONCAT(u.fname, ' ', u.lname) AS doctor_name,
                d.qualification AS doctor_qualification,
                dep.department_id,
                dep.name AS department_name,

                TO_CHAR(
                    s.start_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS start_time,

                TO_CHAR(
                    s.end_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS end_time,

                sb.is_paid,
                sb.rate,
                sb.comment

            FROM session_booking sb

            JOIN dr_session s
                ON sb.doctor_id = s.doctor_id
               AND sb.start_time = s.start_time

            JOIN doctor d
                ON s.doctor_id = d.doctor_id

            JOIN users u
                ON d.doctor_id = u.user_id

            LEFT JOIN department dep
                ON d.department_id = dep.department_id

            WHERE sb.doctor_id = $1
              AND sb.start_time = $2::TIMESTAMP
        `, [
            doctorId,
            startTime
        ]);


        await client.query("COMMIT");

        return {
            status: "UPDATED",
            data: feedbackDetailsResult.rows[0]
        };

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};

// Delete Session Feedback
export const deleteSessionFeedback = async (
    patientId,
    doctorId,
    startTime
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Check and lock doctor

        const doctorResult = await client.query(`
            SELECT doctor_id
            FROM doctor
            WHERE doctor_id = $1
            FOR UPDATE
        `, [doctorId]);


        if (doctorResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "DOCTOR_NOT_FOUND" };
        }


        // Check and lock session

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


        if (sessionResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "SESSION_NOT_FOUND" };
        }


        const session = sessionResult.rows[0];


        // Check and lock booking

        const bookingResult = await client.query(`
            SELECT
                patient_id,
                rate,
                comment

            FROM session_booking

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP

            FOR UPDATE
        `, [
            doctorId,
            startTime
        ]);


        if (
            !session.is_booked ||
            bookingResult.rowCount === 0
        ) {

            await client.query("ROLLBACK");

            return { status: "BOOKING_NOT_FOUND" };
        }


        const booking = bookingResult.rows[0];


        // Check and lock patient

        const patientResult = await client.query(`
            SELECT patient_id
            FROM patient
            WHERE patient_id = $1
            FOR UPDATE
        `, [patientId]);


        if (patientResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return { status: "PATIENT_NOT_FOUND" };
        }


        // Ensure booking belongs to the authenticated patient

        if (booking.patient_id !== patientId) {

            await client.query("ROLLBACK");

            return { status: "NOT_BOOKING_OWNER" };
        }


        // Ensure feedback exists before deleting

        if (
            booking.rate === null &&
            booking.comment === null
        ) {

            await client.query("ROLLBACK");

            return { status: "FEEDBACK_NOT_FOUND" };
        }


        // Clear rating and comment on the booking

        await client.query(`
            UPDATE session_booking

            SET
                rate = NULL,
                comment = NULL

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP
              AND patient_id = $3
        `, [
            doctorId,
            startTime,
            patientId
        ]);


        await client.query("COMMIT");

        return { status: "DELETED" };

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};

// View Session Prescription
export const getSessionPrescription = async (
    patientId,
    doctorId,
    startTime
) => {

    // Check doctor exists

    const doctorResult = await pool.query(`
        SELECT doctor_id
        FROM doctor
        WHERE doctor_id = $1
    `, [doctorId]);


    if (doctorResult.rowCount === 0) {

        return { status: "DOCTOR_NOT_FOUND" };
    }


    // Check session exists

    const sessionResult = await pool.query(`
        SELECT is_booked
        FROM dr_session
        WHERE doctor_id = $1
          AND start_time = $2::TIMESTAMP
    `, [
        doctorId,
        startTime
    ]);


    if (sessionResult.rowCount === 0) {

        return { status: "SESSION_NOT_FOUND" };
    }


    const session = sessionResult.rows[0];


    // Check booking exists

    const bookingResult = await pool.query(`
        SELECT patient_id
        FROM session_booking
        WHERE doctor_id = $1
          AND start_time = $2::TIMESTAMP
    `, [
        doctorId,
        startTime
    ]);


    if (
        !session.is_booked ||
        bookingResult.rowCount === 0
    ) {

        return { status: "BOOKING_NOT_FOUND" };
    }


    const booking = bookingResult.rows[0];


    // Check patient exists

    const patientResult = await pool.query(`
        SELECT patient_id
        FROM patient
        WHERE patient_id = $1
    `, [patientId]);


    if (patientResult.rowCount === 0) {

        return { status: "PATIENT_NOT_FOUND" };
    }


    // Ensure booking belongs to the authenticated patient

    if (booking.patient_id !== patientId) {

        return { status: "NOT_BOOKING_OWNER" };
    }


    // Fetch prescription details for this session

    const prescriptionResult = await pool.query(`
        SELECT
            p.prescription_id,
            s.doctor_id,
            CONCAT(u.fname, ' ', u.lname) AS doctor_name,
            d.qualification AS doctor_qualification,
            dep.department_id,
            dep.name AS department_name,

            TO_CHAR(
                s.start_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS start_time,

            TO_CHAR(
                s.end_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS end_time,

            p.diagnosis,
            p.doctor_notes

        FROM prescription p

        JOIN dr_session s
            ON p.dr_id = s.doctor_id
           AND p.start_time = s.start_time

        JOIN doctor d
            ON s.doctor_id = d.doctor_id

        JOIN users u
            ON d.doctor_id = u.user_id

        LEFT JOIN department dep
            ON d.department_id = dep.department_id

        WHERE p.dr_id = $1
          AND p.start_time = $2::TIMESTAMP
    `, [
        doctorId,
        startTime
    ]);


    if (prescriptionResult.rowCount === 0) {

        return { status: "PRESCRIPTION_NOT_FOUND" };
    }


    const prescription = prescriptionResult.rows[0];


    // Fetch prescribed medicines

    const medicinesResult = await pool.query(`
        SELECT
            m.medicine_id,
            m.name,
            m.category,
            m.price,
            m.is_available

        FROM prescription_medicine pm

        JOIN medicines m
            ON pm.medicine_id = m.medicine_id

        WHERE pm.prescription_id = $1

        ORDER BY
            m.name ASC,
            m.medicine_id ASC
    `, [prescription.prescription_id]);


    return {
        status: "FOUND",
        data: {
            ...prescription,
            medicines: medicinesResult.rows
        }
    };
};



// Get Doctor's Own Sessions
export const getDoctorSessions = async (doctorId) => {

    const result = await pool.query(`

        SELECT

            s.doctor_id,

            TO_CHAR(
                s.start_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS start_time,

            TO_CHAR(
                s.end_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS end_time,


            s.is_booked,

            sb.is_paid,


            -- Session Time Status

            (
                s.start_time > LOCALTIMESTAMP
            ) AS is_future,

            (
                s.start_time <= LOCALTIMESTAMP

                AND s.end_time > LOCALTIMESTAMP

            ) AS is_ongoing,

            (
                s.end_time <= LOCALTIMESTAMP
            ) AS is_past,


            -- Patient Details

            sb.patient_id,

            CASE
                WHEN pu.user_id IS NOT NULL
                THEN CONCAT(pu.fname, ' ', pu.lname)
                ELSE NULL
            END AS patient_name,

            pu.username AS patient_username,


            -- Department Details

            d.department_id,

            dep.name AS department_name,


            -- Clinic Details

            d.clinic_id,

            c.room_num,

            c.floor,


            -- Prescription Details

            pr.prescription_id,

            (
                pr.prescription_id IS NOT NULL
            ) AS has_prescription,


            -- Patient Feedback

            sb.rate,

            sb.comment


        FROM dr_session s


        JOIN doctor d
            ON s.doctor_id = d.doctor_id


        LEFT JOIN department dep
            ON d.department_id = dep.department_id


        LEFT JOIN clinic c
            ON d.clinic_id = c.clinic_id


        LEFT JOIN session_booking sb

            ON s.doctor_id = sb.doctor_id

            AND s.start_time = sb.start_time


        LEFT JOIN users pu
            ON sb.patient_id = pu.user_id


        LEFT JOIN prescription pr

            ON s.doctor_id = pr.dr_id

            AND s.start_time = pr.start_time


        WHERE s.doctor_id = $1


        ORDER BY s.start_time ASC

    `, [doctorId]);


    return result.rows;

};





// Get Booked Patient Medical Record
export const getSessionPatientMedicalRecord = async (
    doctorId,
    startTime,
    db = pool
) => {

    const result = await db.query(`

        SELECT

            p.patient_id,

            CONCAT(
                u.fname, ' ', u.lname
            ) AS patient_name,

            TO_CHAR(
                u.bdate,
                'YYYY-MM-DD'
            ) AS bdate,

            u.gender,

            p.blood_type,


            -- Allergies

            ARRAY(

                SELECT pa.name

                FROM patient_allergies pa

                WHERE pa.patient_id = p.patient_id

                ORDER BY pa.name

            ) AS allergies,


            -- Chronic Diseases

            ARRAY(

                SELECT pcd.name

                FROM patient_chronic_diseases pcd

                WHERE pcd.patient_id = p.patient_id

                ORDER BY pcd.name

            ) AS chronic_diseases,


            -- Previous Surgeries

            ARRAY(

                SELECT pps.name

                FROM patient_previous_surgeries pps

                WHERE pps.patient_id = p.patient_id

                ORDER BY pps.name

            ) AS previous_surgeries,


            -- Current Medications

            ARRAY(

                SELECT pcm.name

                FROM patient_current_medications pcm

                WHERE pcm.patient_id = p.patient_id

                ORDER BY pcm.name

            ) AS current_medications


        FROM dr_session s


        JOIN session_booking sb

            ON s.doctor_id = sb.doctor_id

            AND s.start_time = sb.start_time


        JOIN patient p
            ON sb.patient_id = p.patient_id


        JOIN users u
            ON p.patient_id = u.user_id


        WHERE s.doctor_id = $1

            AND s.start_time = $2::TIMESTAMP

            AND s.is_booked = TRUE

    `, [doctorId, startTime]);


    return result.rows[0] ?? null;

};




// Get Doctor Session Feedback
export const getDoctorSessionFeedback = async (
    doctorId,
    startTime
) => {

    const result = await pool.query(`

        SELECT
            s.doctor_id,

            TO_CHAR(
                s.start_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS start_time,

            TO_CHAR(
                s.end_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS end_time,

            sb.patient_id,

            CONCAT(
                u.fname, ' ', u.lname
            ) AS patient_name,

            sb.rate,

            sb.comment

        FROM dr_session s

        JOIN session_booking sb
            ON s.doctor_id = sb.doctor_id
            AND s.start_time = sb.start_time

        JOIN users u
            ON sb.patient_id = u.user_id

        WHERE s.doctor_id = $1
            AND s.start_time = $2::TIMESTAMP
            AND s.is_booked = TRUE

    `, [doctorId, startTime]);

    return result.rows[0] ?? null;

};





// Get Doctor Session Prescription
export const getDoctorSessionPrescription = async (
    doctorId,
    startTime,
    db = pool
) => {

    const result = await db.query(`

        SELECT
            p.prescription_id,

            s.doctor_id,

            sb.patient_id,

            CONCAT(
                u.fname, ' ', u.lname
            ) AS patient_name,

            TO_CHAR(
                s.start_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS start_time,

            TO_CHAR(
                s.end_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS end_time,

            p.diagnosis,

            p.doctor_notes,

            COALESCE(

                (
                    SELECT JSONB_AGG(

                        JSONB_BUILD_OBJECT(
                            'medicine_id', m.medicine_id,
                            'name', m.name,
                            'category', m.category,
                            'price', m.price,
                            'is_available', m.is_available
                        )

                        ORDER BY
                            m.name ASC,
                            m.medicine_id ASC
                    )

                    FROM prescription_medicine pm

                    JOIN medicines m
                        ON pm.medicine_id = m.medicine_id

                    WHERE pm.prescription_id =
                        p.prescription_id
                ),

                '[]'::JSONB

            ) AS medicines

        FROM dr_session s

        JOIN session_booking sb
            ON s.doctor_id = sb.doctor_id
            AND s.start_time = sb.start_time

        JOIN users u
            ON sb.patient_id = u.user_id

        LEFT JOIN prescription p
            ON s.doctor_id = p.dr_id
            AND s.start_time = p.start_time

        WHERE s.doctor_id = $1

            AND s.start_time = $2::TIMESTAMP

            AND s.is_booked = TRUE

    `, [doctorId, startTime]);

    return result.rows[0] ?? null;

};



// Create or Replace Doctor Prescription
export const upsertDoctorSessionPrescription = async (
    doctorId,
    startTime,
    data
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // ==================== Check Doctor ====================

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


        // ==================== Check Booking ====================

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


        // ==================== Validate Medicines ====================

        const medicinesResult = await client.query(`

            SELECT
                medicine_id

            FROM medicines

            WHERE medicine_id = ANY($1::INT[])

            ORDER BY medicine_id ASC

            FOR SHARE

        `, [
            data.medicine_ids
        ]);


        if (
            medicinesResult.rowCount !==
            data.medicine_ids.length
        ) {

            await client.query("ROLLBACK");

            return {
                status: "MEDICINES_NOT_FOUND"
            };
        }


        // ==================== Create Prescription ====================

        const insertResult = await client.query(`

            INSERT INTO prescription (
                dr_id,
                start_time,
                diagnosis,
                doctor_notes
            )

            VALUES (
                $1,
                $2::TIMESTAMP,
                $3,
                $4
            )

            ON CONFLICT (dr_id, start_time)
            DO NOTHING

            RETURNING prescription_id

        `, [
            doctorId,
            startTime,
            data.diagnosis,
            data.doctor_notes
        ]);


        let prescriptionId;

        let status;


        if (insertResult.rowCount > 0) {

            prescriptionId =
                insertResult.rows[0].prescription_id;

            status = "CREATED";

        } else {


            // ==================== Replace Existing Prescription ====================

            const updateResult = await client.query(`

                UPDATE prescription

                SET
                    diagnosis = $3,

                    doctor_notes = $4

                WHERE dr_id = $1

                    AND start_time = $2::TIMESTAMP

                RETURNING prescription_id

            `, [
                doctorId,
                startTime,
                data.diagnosis,
                data.doctor_notes
            ]);


            prescriptionId =
                updateResult.rows[0].prescription_id;

            status = "UPDATED";

        }


        // ==================== Remove Old Medicine Associations ====================

        await client.query(`

            DELETE FROM prescription_medicine

            WHERE prescription_id = $1

        `, [prescriptionId]);


        // ==================== Insert New Medicine Associations ====================

        if (data.medicine_ids.length > 0) {

            await client.query(`

                INSERT INTO prescription_medicine (
                    prescription_id,
                    medicine_id
                )

                SELECT
                    $1,
                    m.medicine_id

                FROM UNNEST($2::INT[])
                    AS m(medicine_id)

            `, [
                prescriptionId,
                data.medicine_ids
            ]);

        }


        // ==================== Retrieve Updated Prescription ====================

        const prescription =
            await getDoctorSessionPrescription(
                doctorId,
                startTime,
                client
            );


        if (
            !prescription ||
            prescription.prescription_id === null
        ) {

            throw new Error(
                "Failed to retrieve saved prescription"
            );

        }


        await client.query("COMMIT");


        return {

            status,

            data: prescription

        };


    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();

    }

};



// Update Booked Patient Medical Record
export const updateSessionPatientMedicalRecord = async (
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

            FOR UPDATE

        `, [patientId]);


        if (patientResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return {
                status: "PATIENT_NOT_FOUND"
            };
        }


        // ==================== Update Blood Type ====================

        if (data.blood_type !== undefined) {

            await client.query(`

                UPDATE patient

                SET blood_type = $2

                WHERE patient_id = $1

            `, [
                patientId,
                data.blood_type
            ]);

        }


        // ==================== Medical Record Tables ====================

        const medicalRecordTables = {

            allergies:
                "patient_allergies",

            chronic_diseases:
                "patient_chronic_diseases",

            previous_surgeries:
                "patient_previous_surgeries",

            current_medications:
                "patient_current_medications"

        };


        // ==================== Replace Provided Lists ====================

        for (const [field, table] of
            Object.entries(medicalRecordTables)) {

            if (data[field] === undefined) {

                continue;

            }


            // Remove previous entries

            await client.query(`

                DELETE FROM ${table}

                WHERE patient_id = $1

            `, [patientId]);


            // Insert new entries

            if (data[field].length > 0) {

                await client.query(`

                    INSERT INTO ${table} (
                        patient_id,
                        name
                    )

                    SELECT
                        $1,
                        item.name

                    FROM UNNEST($2::TEXT[])
                        AS item(name)

                `, [
                    patientId,
                    data[field]
                ]);

            }

        }


        // ==================== Retrieve Updated Record ====================

        const medicalRecord =
            await getSessionPatientMedicalRecord(
                doctorId,
                startTime,
                client
            );


        if (!medicalRecord) {

            throw new Error(
                "Failed to retrieve updated medical record"
            );

        }


        await client.query("COMMIT");


        return {

            status: "UPDATED",

            data: medicalRecord

        };


    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();

    }

};