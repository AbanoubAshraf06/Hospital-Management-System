import pool from "../../config/database.js";


// Get All Payments
export const getAllPayments = async () => {

    const result = await pool.query(`

        SELECT
            pay.payment_id,

            pay.patient_id,

            CASE
                WHEN u.user_id IS NOT NULL
                THEN CONCAT(u.fname, ' ', u.lname)
                ELSE NULL
            END AS patient_name,

            u.username AS patient_username,

            pay.type,

            pay.price AS paid_amount,

            TO_CHAR(
                pay.date,
                'YYYY-MM-DD'
            ) AS date

        FROM payment pay

        LEFT JOIN users u
            ON pay.patient_id = u.user_id

        ORDER BY
            pay.date DESC,
            pay.payment_id DESC

    `);

    return result.rows;
};


// Get Patient Payment History
export const getPatientPayments = async (patientId) => {

    const patientResult = await pool.query(`
        SELECT 1
        FROM patient
        WHERE patient_id = $1
    `, [patientId]);

    if (patientResult.rowCount === 0) {

        return { status: "PATIENT_NOT_FOUND" };
    }

    const result = await pool.query(`

        SELECT
            pay.payment_id,

            pay.type,

            pay.price AS paid_amount,

            TO_CHAR(
                pay.date,
                'YYYY-MM-DD'
            ) AS date

        FROM payment pay

        WHERE pay.patient_id = $1

        ORDER BY
            pay.date DESC,
            pay.payment_id DESC

    `, [patientId]);

    return {
        status: "OK",
        data: result.rows
    };
};


// Get Patient Payment Summary
export const getPatientPaymentSummary = async (patientId) => {

    const patientResult = await pool.query(`
        SELECT 1
        FROM patient
        WHERE patient_id = $1
    `, [patientId]);

    if (patientResult.rowCount === 0) {

        return { status: "PATIENT_NOT_FOUND" };
    }

    const result = await pool.query(`

        WITH payment_summary AS (

            SELECT
                COUNT(*)::INT AS payment_count,
                COALESCE(SUM(price), 0) AS total_paid

            FROM payment

            WHERE patient_id = $1
        ),

        unpaid_sessions AS (

            SELECT
                COUNT(*)::INT AS count,
                COALESCE(SUM(dep.price), 0) AS amount

            FROM session_booking sb

            JOIN dr_session s
                ON sb.doctor_id = s.doctor_id
               AND sb.start_time = s.start_time

            JOIN doctor d
                ON sb.doctor_id = d.doctor_id

            LEFT JOIN department dep
                ON d.department_id = dep.department_id

            WHERE sb.patient_id = $1
              AND sb.is_paid = FALSE
        ),

        unpaid_medicines AS (

            SELECT
                COUNT(*)::INT AS count,
                COALESCE(SUM(m.price * o.quantity), 0) AS amount

            FROM medicine_orders o

            JOIN medicines m
                ON o.medicine_id = m.medicine_id

            WHERE o.patient_id = $1
              AND o.is_paid = FALSE
        ),

        unpaid_packages AS (

            SELECT
                COUNT(*)::INT AS count,
                COALESCE(SUM(hp.price), 0) AS amount

            FROM package_orders o

            JOIN health_package hp
                ON o.package_id = hp.package_id

            WHERE o.patient_id = $1
              AND o.is_paid = FALSE
        ),

        active_icu AS (

            SELECT
                COUNT(*)::INT AS count,

                COALESCE(
                    SUM(
                        ROUND(
                            GREATEST(
                                1,
                                CEIL(
                                    EXTRACT(EPOCH FROM (
                                        LOCALTIMESTAMP - ia.admit_time
                                    )) / 86400
                                )
                            )::INT * ir.price_per_day,
                            2
                        )
                    ),
                    0
                ) AS amount

            FROM icu_admission ia

            JOIN icu_room ir
                ON ia.room_id = ir.room_id

            WHERE ia.patient_id = $1
              AND ia.discharge_time IS NULL
        )

        SELECT

            ps.payment_count,

            ps.total_paid,

            (
                us.amount +
                um.amount +
                up.amount +
                ai.amount
            ) AS unpaid_fees,

            (
                ps.total_paid +
                us.amount +
                um.amount +
                up.amount +
                ai.amount
            ) AS total_fees,

            us.count AS unpaid_sessions_count,
            us.amount AS unpaid_sessions_amount,

            um.count AS unpaid_medicines_count,
            um.amount AS unpaid_medicines_amount,

            up.count AS unpaid_packages_count,
            up.amount AS unpaid_packages_amount,

            ai.count AS active_icu_count,
            ai.amount AS active_icu_amount

        FROM payment_summary ps

        CROSS JOIN unpaid_sessions us

        CROSS JOIN unpaid_medicines um

        CROSS JOIN unpaid_packages up

        CROSS JOIN active_icu ai

    `, [patientId]);

    return {
        status: "OK",
        data: result.rows[0]
    };
};