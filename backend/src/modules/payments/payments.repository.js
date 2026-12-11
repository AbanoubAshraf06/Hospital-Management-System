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