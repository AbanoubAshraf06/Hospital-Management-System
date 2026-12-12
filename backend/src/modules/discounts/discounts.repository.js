import pool from "../../config/database.js";

// Get Discount Settings
export const getDiscountSettings = async () => {

    const result = await pool.query(`

        SELECT
            type,
            percent

        FROM discount_settings

        ORDER BY type ASC

    `);

    return result.rows;

};


// Update Discount Percentage
export const updateDiscountPercentage = async (type, percent) => {

    const result = await pool.query(`

        UPDATE discount_settings

        SET percent = $1

        WHERE type = $2

        RETURNING
            type,
            percent

    `, [percent, type]);


    return result.rows[0] ?? null;

};



// Get Discount Details
export const getDiscountDetails = async (type) => {

    const result = await pool.query(`

        SELECT

            ds.type,

            ds.percent,


            -- Total Discount Usage

            COUNT(d.discount_id)::INT AS total_usage,


            -- Unique Patients

            COUNT(DISTINCT d.patient_id)::INT AS unique_patients,


            -- Discount Usage History

            COALESCE(

                JSON_AGG(

                    JSON_BUILD_OBJECT(

                        'discount_id', d.discount_id,

                        'patient_id', d.patient_id,

                        'patient_name',

                        CASE
                            WHEN u.user_id IS NOT NULL
                            THEN CONCAT(u.fname, ' ', u.lname)
                            ELSE NULL
                        END,

                        'patient_username', u.username,

                        'date', TO_CHAR(d.date, 'YYYY-MM-DD')

                    )

                    ORDER BY
                        d.date DESC,
                        d.discount_id DESC

                ) FILTER (
                    WHERE d.discount_id IS NOT NULL
                ),

                '[]'::JSON

            ) AS usage_history


        FROM discount_settings ds


        LEFT JOIN discount d
            ON ds.type = d.type


        LEFT JOIN users u
            ON d.patient_id = u.user_id


        WHERE ds.type = $1


        GROUP BY
            ds.type,
            ds.percent

    `, [type]);


    return result.rows[0] ?? null;

};

// Get Patient Applied Discounts
export const getPatientDiscounts = async (patientId) => {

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

            d.discount_id,

            d.type,

            ds.percent,

            TO_CHAR(
                d.date,
                'YYYY-MM-DD'
            ) AS date

        FROM discount d

        LEFT JOIN discount_settings ds
            ON d.type = ds.type

        WHERE d.patient_id = $1

        ORDER BY
            d.date DESC,
            d.discount_id DESC

    `, [patientId]);

    return {
        status: "OK",
        data: result.rows
    };

};