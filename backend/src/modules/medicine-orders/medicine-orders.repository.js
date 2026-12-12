import pool from "../../config/database.js";


// Unpaid Medicine Orders Query
const unpaidOrdersQuery = `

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

    order_details AS (

        SELECT
            o.patient_id,

            CONCAT(u.fname, ' ', u.lname)
                AS patient_name,

            o.medicine_id,

            m.name AS medicine_name,

            m.category,

            m.is_available,

            o.order_time,

            o.quantity,

            m.price AS unit_price,

            m.price * o.quantity AS total_price,

            o.is_paid,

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

        FROM medicine_orders o

        JOIN medicines m
            ON o.medicine_id = m.medicine_id

        JOIN users u
            ON o.patient_id = u.user_id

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
                THEN 0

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
        medicine_id,
        medicine_name,
        category,
        is_available,

        TO_CHAR(
            order_time,
            'YYYY-MM-DD"T"HH24:MI:SS.US'
        ) AS order_time,

        quantity,
        unit_price,
        total_price,
        is_paid,

        CASE
            WHEN reward_discount_percent > 0
            THEN eligible_discount
            ELSE NULL
        END AS discount_type,

        reward_discount_percent,

        insurance_percent,

        discount_percent,

        total_price - ROUND(
            total_price * (1 - discount_percent / 100),
            2
        ) AS discount_amount,

        ROUND(
            total_price * (1 - discount_percent / 100),
            2
        ) AS final_price,

        (
            discount_percent IS NOT NULL
            AND total_price <= 99999999.99
        ) AS can_pay

    FROM combined_discounts

`;


// Get Unpaid Medicine Orders
export const getUnpaidMedicineOrders = async () => {

    const query = `
        ${unpaidOrdersQuery}

        ORDER BY
            order_time DESC,
            patient_id ASC,
            medicine_id ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};


// Pay Medicine Order
export const payMedicineOrder = async (
    patientId,
    medicineId,
    orderTime
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        const fail = async (status) => {

            await client.query("ROLLBACK");

            return { status };
        };


        // Lock medicine against price or availability changes

        const medicineResult = await client.query(`
            SELECT
                medicine_id,
                is_available

            FROM medicines

            WHERE medicine_id = $1

            FOR SHARE
        `, [medicineId]);


        if (medicineResult.rowCount === 0) {

            return await fail("MEDICINE_NOT_FOUND");
        }


        // Check and lock medicine order

        const orderResult = await client.query(`
            SELECT
                quantity,
                is_paid

            FROM medicine_orders

            WHERE patient_id = $1
              AND medicine_id = $2
              AND order_time = $3::TIMESTAMP

            FOR UPDATE
        `, [
            patientId,
            medicineId,
            orderTime
        ]);


        if (orderResult.rowCount === 0) {

            return await fail("ORDER_NOT_FOUND");
        }


        if (orderResult.rows[0].is_paid) {

            return await fail("ALREADY_PAID");
        }


        // Lock patient to serialize payment discount calculations

        const patientResult = await client.query(`
            SELECT patient_id

            FROM patient

            WHERE patient_id = $1

            FOR UPDATE
        `, [patientId]);


        if (patientResult.rowCount === 0) {

            return await fail("PATIENT_NOT_FOUND");
        }


        // Prevent discount settings from changing during payment

        await client.query(`
            SELECT type

            FROM discount_settings

            ORDER BY type

            FOR SHARE
        `);


        // Lock patient's insurance assignment

         const insuranceResult = await client.query(`
         SELECT insurance_id

          FROM patient_insurance

             WHERE patient_id = $1

             FOR SHARE
        `, [patientId]);


        // Lock insurance coverage percentage

        if (insuranceResult.rowCount > 0) {

         await client.query(`
              SELECT coverage_percent

              FROM insurance

              WHERE insurance_id = $1

                FOR SHARE

            `, [insuranceResult.rows[0].insurance_id]);
            }


        // Calculate current price and discount

        const priceResult = await client.query(`
            ${unpaidOrdersQuery}

            WHERE patient_id = $1
              AND medicine_id = $2
              AND order_time = $3::TIMESTAMP
        `, [
            patientId,
            medicineId,
            orderTime
        ]);


        if (priceResult.rowCount === 0) {

            return await fail("ORDER_NOT_FOUND");
        }


        const order = priceResult.rows[0];


        if (order.discount_percent === null) {

            return await fail("DISCOUNT_UNAVAILABLE");
        }


        if (Number(order.total_price) > 99999999.99) {

            return await fail("TOTAL_TOO_LARGE");
        }


        // Mark medicine order as paid

        await client.query(`
            UPDATE medicine_orders

            SET is_paid = TRUE

            WHERE patient_id = $1
              AND medicine_id = $2
              AND order_time = $3::TIMESTAMP
              AND is_paid = FALSE
        `, [
            patientId,
            medicineId,
            orderTime
        ]);


        // Insert original total price
        // Discount trigger applies the discount automatically

        const paymentResult = await client.query(`
            INSERT INTO payment (
                patient_id,
                price,
                type
            )

            VALUES (
                $1,
                $2,
                'MEDICINE'
            )

            RETURNING
                payment_id,
                patient_id,
                price,
                type,
                date::TEXT AS date
        `, [
            patientId,
            order.total_price
        ]);


        const payment = paymentResult.rows[0];


        // Prepare response

const data = {

    payment_id: payment.payment_id,

    patient_id: payment.patient_id,

    medicine_id: medicineId,

    medicine_name: order.medicine_name,

    order_time: order.order_time,

    quantity: order.quantity,

    unit_price: Number(order.unit_price),

    total_price: Number(order.total_price),

    discount_type: order.discount_type,

    reward_discount_percent:
        Number(order.reward_discount_percent),

    insurance_percent:
        Number(order.insurance_percent),

    discount_percent:
        Number(order.discount_percent),

    discount_amount: Number(
        (
            Number(order.total_price) -
            Number(payment.price)
        ).toFixed(2)
    ),

    paid_amount: Number(payment.price),

    type: payment.type,

    date: payment.date,

    is_paid: true

};


        await client.query("COMMIT");


        return {

            status: "PAID",

            data

        };

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};

// Get Patient Medicine Orders (Paid & Unpaid)
export const getPatientMedicineOrders = async (patientId) => {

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

        order_items AS (

            SELECT
                o.medicine_id,
                m.name AS medicine_name,
                m.category,
                m.is_available,
                o.order_time,
                o.quantity,
                m.price AS unit_price,
                m.price * o.quantity AS total_price,
                o.is_paid

            FROM medicine_orders o

            JOIN medicines m
                ON o.medicine_id = m.medicine_id

            WHERE o.patient_id = $1
        )

        SELECT
            oi.medicine_id,
            oi.medicine_name,
            oi.category,
            oi.is_available,

            TO_CHAR(
                oi.order_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS order_time,

            oi.quantity,
            oi.unit_price,
            oi.total_price,
            oi.is_paid,

            CASE
                WHEN oi.is_paid = TRUE OR oi.total_price IS NULL THEN NULL
                WHEN cd.reward_discount_percent > 0 THEN cd.eligible_discount
                ELSE NULL
            END AS discount_type,

            CASE
                WHEN oi.is_paid = TRUE OR oi.total_price IS NULL THEN NULL
                ELSE cd.reward_discount_percent
            END AS reward_discount_percent,

            CASE
                WHEN oi.is_paid = TRUE OR oi.total_price IS NULL THEN NULL
                ELSE cd.insurance_percent
            END AS insurance_percent,

            CASE
                WHEN oi.is_paid = TRUE OR oi.total_price IS NULL THEN NULL
                ELSE cd.discount_percent
            END AS discount_percent,

            CASE
                WHEN oi.is_paid = TRUE OR oi.total_price IS NULL THEN NULL
                ELSE oi.total_price - ROUND(
                    oi.total_price * (1 - cd.discount_percent / 100),
                    2
                )
            END AS discount_amount,

            CASE
                WHEN oi.is_paid = TRUE OR oi.total_price IS NULL THEN NULL
                ELSE ROUND(
                    oi.total_price * (1 - cd.discount_percent / 100),
                    2
                )
            END AS final_price

        FROM order_items oi

        CROSS JOIN combined_discount cd

        ORDER BY
            oi.order_time DESC,
            oi.medicine_id ASC
    `;

    const result = await pool.query(query, [patientId]);

    return {
        status: "OK",
        data: result.rows
    };
};

// Order Medicine (Patient)
export const orderMedicine = async (
    patientId,
    medicineId,
    quantity
) => {

    const client = await pool.connect();

    const fail = async (status) => {

        await client.query("ROLLBACK");

        return { status };
    };

    try {

        await client.query("BEGIN");


        // Lock medicine against concurrent availability or price changes

        const medicineResult = await client.query(`
            SELECT
                medicine_id,
                price,
                is_available

            FROM medicines

            WHERE medicine_id = $1

            FOR SHARE
        `, [medicineId]);


        if (medicineResult.rowCount === 0) {

            return await fail("MEDICINE_NOT_FOUND");
        }


        const medicine = medicineResult.rows[0];


        if (!medicine.is_available) {

            return await fail("MEDICINE_UNAVAILABLE");
        }


        if (Number(medicine.price) * quantity > 99999999.99) {

            return await fail("TOTAL_TOO_LARGE");
        }


        // Verify and lock patient

        const patientResult = await client.query(`
            SELECT patient_id

            FROM patient

            WHERE patient_id = $1

            FOR SHARE
        `, [patientId]);


        if (patientResult.rowCount === 0) {

            return await fail("PATIENT_NOT_FOUND");
        }


        // Insert unpaid medicine order

        const insertResult = await client.query(`
            INSERT INTO medicine_orders (
                patient_id,
                medicine_id,
                order_time,
                quantity,
                is_paid
            )

            VALUES (
                $1,
                $2,
                clock_timestamp()::TIMESTAMP,
                $3,
                FALSE
            )

            RETURNING
                TO_CHAR(
                    order_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS order_time
        `, [
            patientId,
            medicineId,
            quantity
        ]);


        const orderTime =
            insertResult.rows[0].order_time;


        // Reuse unpaid orders query to fetch order details and live discount preview

        const previewQuery =
            unpaidOrdersQuery
                .trim()
                .replace(/;$/, "");


        const previewResult = await client.query(`
            SELECT preview.*

            FROM (
                ${previewQuery}
            ) AS preview

            WHERE preview.patient_id = $1
              AND preview.medicine_id = $2
              AND preview.order_time = $3
        `, [
            patientId,
            medicineId,
            orderTime
        ]);


        if (previewResult.rowCount === 0) {

            return await fail("ORDER_NOT_FOUND");
        }


        await client.query("COMMIT");


        return {

            status: "CREATED",

            data: previewResult.rows[0]
        };

    } catch (error) {

        await client.query("ROLLBACK");


        if (error.code === "23505") {

            return {
                status: "CONCURRENT_ORDER"
            };
        }


        if (
            error.code === "40P01" ||
            error.code === "40001"
        ) {

            return {
                status: "CONCURRENT_UPDATE"
            };
        }


        throw error;

    } finally {

        client.release();
    }
};

// Cancel Unpaid Medicine Order
export const cancelMedicineOrder = async (
    patientId,
    medicineId,
    orderTime
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // 1. Check and lock medicine first (matches payMedicineOrder lock order)

        const medicineResult = await client.query(`
            SELECT medicine_id
            FROM medicines
            WHERE medicine_id = $1
            FOR SHARE
        `, [medicineId]);


        if (medicineResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "MEDICINE_NOT_FOUND";
        }


        // 2. Check and lock the patient's medicine order

        const orderResult = await client.query(`
            SELECT is_paid

            FROM medicine_orders

            WHERE patient_id = $1
              AND medicine_id = $2
              AND order_time = $3::TIMESTAMP

            FOR UPDATE
        `, [
            patientId,
            medicineId,
            orderTime
        ]);


        if (orderResult.rowCount === 0) {

            const patientCheck = await client.query(`
                SELECT 1
                FROM patient
                WHERE patient_id = $1
            `, [patientId]);

            await client.query("ROLLBACK");

            return patientCheck.rowCount === 0
                ? "PATIENT_NOT_FOUND"
                : "ORDER_NOT_FOUND";
        }


        const order = orderResult.rows[0];


        // 3. Lock patient after medicine_orders (matches payMedicineOrder lock order)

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


        // Reject already-paid medicine orders

        if (order.is_paid) {

            await client.query("ROLLBACK");

            return "ORDER_ALREADY_PAID";
        }


        // Delete the unpaid medicine order

        await client.query(`
            DELETE FROM medicine_orders

            WHERE patient_id = $1
              AND medicine_id = $2
              AND order_time = $3::TIMESTAMP
              AND is_paid = FALSE
        `, [
            patientId,
            medicineId,
            orderTime
        ]);


        await client.query("COMMIT");

        return "CANCELED";

    } catch (error) {

        await client.query("ROLLBACK");

        if (
            error.code === "40P01" ||
            error.code === "40001"
        ) {

            return "CONCURRENT_UPDATE";
        }

        throw error;

    } finally {

        client.release();
    }
};