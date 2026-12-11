import pool from "../../config/database.js";


// Unpaid Package Orders Query

export const unpaidPackageOrdersQuery = `
    WITH payment_totals AS (

        SELECT
            patient_id,
            COUNT(*) AS payment_count,
            COALESCE(SUM(price), 0) AS total_paid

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

    package_details AS (

        SELECT
            hp.package_id,
            hp.price,

            COALESCE(
                SUM(dp.quantity),
                0
            ) AS total_sessions,

            COALESCE(
                JSON_AGG(
                    JSON_BUILD_OBJECT(
                        'department_id', d.department_id,
                        'name', d.name,
                        'quantity', dp.quantity
                    )
                    ORDER BY d.name ASC
                ) FILTER (
                    WHERE d.department_id IS NOT NULL
                ),
                '[]'::JSON
            ) AS departments

        FROM health_package hp

        LEFT JOIN department_package dp
            ON hp.package_id = dp.package_id

        LEFT JOIN department d
            ON dp.department_id = d.department_id

        GROUP BY
            hp.package_id,
            hp.price

    ),

    order_details AS (

        SELECT
            o.patient_id,

            CONCAT(u.fname, ' ', u.lname) AS patient_name,

            o.package_id,
            o.order_time,
            o.is_paid,

            pkg.price,
            pkg.total_sessions,
            pkg.departments,

            COALESCE(
                i.coverage_percent,
                0
            ) AS insurance_percent,

            CASE

                WHEN COALESCE(pt.payment_count, 0) = 0

                    THEN 'FIRST_PAYMENT'::discount_type

                WHEN FLOOR(
                    COALESCE(pt.total_paid, 0) / 10000
                ) > COALESCE(lr.used_rewards, 0)

                    THEN 'LOYALTY'::discount_type

                ELSE NULL

            END AS eligible_discount

        FROM package_orders o

        JOIN users u
            ON o.patient_id = u.user_id

        JOIN package_details pkg
            ON o.package_id = pkg.package_id

        LEFT JOIN payment_totals pt
            ON o.patient_id = pt.patient_id

        LEFT JOIN loyalty_rewards lr
            ON o.patient_id = lr.patient_id

        LEFT JOIN patient_insurance pi
            ON o.patient_id = pi.patient_id

        LEFT JOIN insurance i
            ON pi.insurance_id = i.insurance_id

        WHERE o.is_paid = FALSE

    ),

    order_prices AS (

        SELECT
            od.*,

            CASE

                WHEN od.eligible_discount IS NULL

                    THEN 0::NUMERIC

                ELSE ds.percent

            END AS reward_discount_percent

        FROM order_details od

        LEFT JOIN discount_settings ds
            ON od.eligible_discount = ds.type

    ),

    combined_discounts AS (

        SELECT
            op.*,

            100 * (
                1 -
                (
                    (1 - reward_discount_percent / 100)
                    *
                    (1 - insurance_percent / 100)
                )
            ) AS discount_percent

        FROM order_prices op

    )

    SELECT
        patient_id,
        patient_name,
        package_id,

        TO_CHAR(
            order_time,
            'YYYY-MM-DD"T"HH24:MI:SS.US'
        ) AS order_time,

        price,
        total_sessions,
        departments,
        is_paid,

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
        ) AS final_price,

        (
            discount_percent IS NOT NULL
            AND total_sessions > 0
        ) AS can_pay

    FROM combined_discounts
`;


// Get All Unpaid Package Orders

export const getUnpaidPackageOrders = async () => {

    const query = `
        ${unpaidPackageOrdersQuery}

        ORDER BY
            combined_discounts.order_time DESC,
            patient_id ASC,
            package_id ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};