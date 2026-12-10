import pool from "../../config/database.js";

// Get All Patients
export const getAllPatients = async () => {

    const query = `
        SELECT
            user_id,
            CONCAT(fname, ' ', lname) AS fullname,
            username
        FROM users
        WHERE role = 'patient'
        ORDER BY user_id ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};

// Get Patient Details
export const getPatientDetails = async (patientId) => {

    const query = `
        WITH paid AS (

            SELECT COALESCE(SUM(price), 0) AS total_paid
            FROM payment
            WHERE patient_id = $1

        ),

        unpaid_items AS (

            -- Unpaid sessions

            SELECT dep.price AS amount
            FROM session_booking sb
            JOIN doctor d
                ON sb.doctor_id = d.doctor_id
            LEFT JOIN department dep
                ON d.department_id = dep.department_id
            WHERE sb.patient_id = $1
              AND sb.is_paid = FALSE

            UNION ALL

            -- Unpaid medicine orders

            SELECT m.price * mo.quantity AS amount
            FROM medicine_orders mo
            JOIN medicines m
                ON mo.medicine_id = m.medicine_id
            WHERE mo.patient_id = $1
              AND mo.is_paid = FALSE

            UNION ALL

            -- Unpaid health packages

            SELECT hp.price AS amount
            FROM package_orders po
            JOIN health_package hp
                ON po.package_id = hp.package_id
            WHERE po.patient_id = $1
              AND po.is_paid = FALSE

            UNION ALL

            -- Active ICU admissions

            SELECT
                GREATEST(
                    1,
                    CEIL(
                        EXTRACT(EPOCH FROM (
                            LOCALTIMESTAMP - ia.admit_time
                        )) / 86400
                    )
                ) * ir.price_per_day AS amount
            FROM icu_admission ia
            LEFT JOIN icu_room ir
                ON ia.room_id = ir.room_id
            WHERE ia.patient_id = $1
              AND ia.discharge_time IS NULL

        ),

        unpaid AS (

            SELECT
                CASE
                    WHEN COUNT(*) FILTER (
                        WHERE amount IS NULL
                    ) > 0
                    THEN NULL
                    ELSE COALESCE(SUM(amount), 0)
                END AS remaining_fees

            FROM unpaid_items

        )

        SELECT
            u.user_id,
            u.username,
            CONCAT(u.fname, ' ', u.lname) AS fullname,
            u.email,
            u.phone,
            TO_CHAR(u.bdate, 'YYYY-MM-DD') AS bdate,
            u.gender,
            TO_CHAR(u.created_at, 'YYYY-MM-DD') AS created_at,

            p.governorate,
            p.city,
            p.street,
            p.blood_type,
            p.emergency_phone,

            paid.total_paid + unpaid.remaining_fees AS total_fees,
            paid.total_paid,
            unpaid.remaining_fees

        FROM users u

        JOIN patient p
            ON u.user_id = p.patient_id

        CROSS JOIN paid
        CROSS JOIN unpaid

        WHERE u.user_id = $1
          AND u.role = 'patient'
    `;

    const result = await pool.query(query, [patientId]);

    return result.rows[0] || null;
};