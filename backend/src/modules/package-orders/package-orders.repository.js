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



// Pay Package Order

export const payPackageOrder = async (
    patientId,
    packageId,
    orderTime,
    sessions
) => {

    const client = await pool.connect();

    const fail = async (status) => {

        await client.query("ROLLBACK");

        return { status };
    };

    try {

        await client.query("BEGIN");


        // Check and lock health package

        const packageResult = await client.query(`
            SELECT
                package_id,
                price

            FROM health_package

            WHERE package_id = $1

            FOR UPDATE
        `, [packageId]);


        if (packageResult.rowCount === 0) {

            return await fail("PACKAGE_NOT_FOUND");
        }


        const healthPackage = packageResult.rows[0];


        // Check and lock package order

        const orderResult = await client.query(`
            SELECT is_paid

            FROM package_orders

            WHERE patient_id = $1
              AND package_id = $2
              AND order_time = $3::TIMESTAMP

            FOR UPDATE
        `, [
            patientId,
            packageId,
            orderTime
        ]);


        if (orderResult.rowCount === 0) {

            return await fail("ORDER_NOT_FOUND");
        }


        if (orderResult.rows[0].is_paid) {

            return await fail("ALREADY_PAID");
        }


        // Get required department quantities

        const departmentResult = await client.query(`
            SELECT
                department_id,
                quantity

            FROM department_package

            WHERE package_id = $1

            ORDER BY department_id

            FOR SHARE
        `, [packageId]);


        const departments = departmentResult.rows;


        if (departments.length === 0) {

            return await fail("EMPTY_PACKAGE");
        }


        // Calculate total required sessions

        const totalSessions = departments.reduce(

            (total, department) =>
                total + department.quantity,

            0
        );


        if (sessions.length !== totalSessions) {

            return await fail("INVALID_SESSION_COUNT");
        }


        // Prepare selected session identifiers

        const doctorIds = sessions.map(
            session => session.doctor_id
        );

        const startTimes = sessions.map(
            session => session.start_time
        );

        const uniqueDoctorIds = [
            ...new Set(doctorIds)
        ];


        // Lock all selected doctors
        // Prevent department changes during payment

        const doctorResult = await client.query(`
            SELECT
                doctor_id,
                department_id

            FROM doctor

            WHERE doctor_id = ANY($1::INT[])

            ORDER BY doctor_id

            FOR UPDATE
        `, [uniqueDoctorIds]);


        if (
            doctorResult.rowCount !==
            uniqueDoctorIds.length
        ) {

            return await fail("DOCTOR_NOT_FOUND");
        }


        // Check and lock all selected sessions

        const sessionResult = await client.query(`
            SELECT

                s.doctor_id,

                d.department_id,

                TO_CHAR(
                    s.start_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS start_time,

                TO_CHAR(
                    s.end_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS end_time,

                s.is_booked,

                s.start_time >
                    clock_timestamp()::TIMESTAMP
                    AS is_future

            FROM dr_session s

            JOIN doctor d
                ON s.doctor_id = d.doctor_id

            WHERE EXISTS (

                SELECT 1

                FROM UNNEST(
                    $1::INT[],
                    $2::TIMESTAMP[]
                ) AS selected(
                    doctor_id,
                    start_time
                )

                WHERE selected.doctor_id = s.doctor_id
                  AND selected.start_time = s.start_time
            )

            ORDER BY
                s.doctor_id,
                s.start_time

            FOR UPDATE OF s
        `, [
            doctorIds,
            startTimes
        ]);


        if (sessionResult.rowCount !== sessions.length) {

            return await fail(
                "INVALID_SELECTED_SESSIONS"
            );
        }


        const selectedSessions = sessionResult.rows;


        // Reject booked or expired sessions

        for (const session of selectedSessions) {

            if (session.is_booked) {

                return await fail(
                    "SESSION_NOT_AVAILABLE"
                );
            }


            if (!session.is_future) {

                return await fail(
                    "SESSION_ALREADY_STARTED"
                );
            }
        }


        // Validate department quantities

        const requiredDepartments = new Map(

            departments.map(department => [

                department.department_id,

                department.quantity

            ])
        );


        const selectedDepartments = new Map();


        for (const session of selectedSessions) {

            const departmentId =
                session.department_id;


            if (!requiredDepartments.has(departmentId)) {

                return await fail(
                    "INVALID_SESSION_DEPARTMENT"
                );
            }


            selectedDepartments.set(

                departmentId,

                (selectedDepartments.get(
                    departmentId
                ) ?? 0) + 1
            );
        }


        for (
            const [departmentId, requiredQuantity]
            of requiredDepartments
        ) {

            const selectedQuantity =
                selectedDepartments.get(
                    departmentId
                ) ?? 0;


            if (
                selectedQuantity !== requiredQuantity
            ) {

                return await fail(
                    "INVALID_DEPARTMENT_QUANTITY"
                );
            }
        }


        // Check and lock patient

        const patientResult = await client.query(`
            SELECT patient_id

            FROM patient

            WHERE patient_id = $1

            FOR UPDATE
        `, [patientId]);


        if (patientResult.rowCount === 0) {

            return await fail("PATIENT_NOT_FOUND");
        }


        // Check overlapping sessions
        // Including existing paid and unpaid bookings

        const overlapResult = await client.query(`
            WITH selected_sessions AS (

                SELECT

                    s.doctor_id,

                    s.start_time,

                    s.end_time

                FROM dr_session s

                JOIN UNNEST(
                    $1::INT[],
                    $2::TIMESTAMP[]
                ) AS selected(
                    doctor_id,
                    start_time
                )

                    ON selected.doctor_id = s.doctor_id

                    AND selected.start_time = s.start_time
            )

            SELECT

                EXISTS (

                    SELECT 1

                    FROM selected_sessions a

                    JOIN selected_sessions b

                        ON (a.doctor_id, a.start_time)
                            <
                           (b.doctor_id, b.start_time)

                        AND a.start_time < b.end_time

                        AND a.end_time > b.start_time

                ) AS selected_overlap,

                EXISTS (

                    SELECT 1

                    FROM selected_sessions selected

                    JOIN dr_session existing

                        ON selected.start_time
                            < existing.end_time

                        AND selected.end_time
                            > existing.start_time

                    JOIN session_booking sb

                        ON existing.doctor_id
                            = sb.doctor_id

                        AND existing.start_time
                            = sb.start_time

                    WHERE sb.patient_id = $3

                ) AS patient_overlap

        `, [
            doctorIds,
            startTimes,
            patientId
        ]);


        if (overlapResult.rows[0].selected_overlap) {

            return await fail(
                "SELECTED_SESSIONS_OVERLAP"
            );
        }


        if (overlapResult.rows[0].patient_overlap) {

            return await fail(
                "PATIENT_SESSIONS_OVERLAP"
            );
        }


        // Lock reward discount settings

        await client.query(`
            SELECT type

            FROM discount_settings

            ORDER BY type

            FOR SHARE
        `);


        // Lock patient insurance assignment

        const patientInsuranceResult =
            await client.query(`
                SELECT insurance_id

                FROM patient_insurance

                WHERE patient_id = $1

                FOR SHARE
            `, [patientId]);


        // Lock insurance coverage

        if (patientInsuranceResult.rowCount > 0) {

            const insuranceResult =
                await client.query(`
                    SELECT coverage_percent

                    FROM insurance

                    WHERE insurance_id = $1

                    FOR SHARE
                `, [

                    patientInsuranceResult
                        .rows[0].insurance_id

                ]);


            if (insuranceResult.rowCount === 0) {

                return await fail(
                    "DISCOUNT_UNAVAILABLE"
                );
            }
        }


        // Reuse existing unpaid package query
        // Calculate current price and discounts

        const previewQuery =
            unpaidPackageOrdersQuery
                .trim()
                .replace(/;$/, "");


        const previewResult = await client.query(`
            SELECT preview.*

            FROM (
                ${previewQuery}
            ) AS preview

            WHERE preview.patient_id = $1

              AND preview.package_id = $2

              AND preview.order_time = TO_CHAR(
                  $3::TIMESTAMP,
                  'YYYY-MM-DD"T"HH24:MI:SS.US'
              )
        `, [
            patientId,
            packageId,
            orderTime
        ]);


        if (previewResult.rowCount === 0) {

            return await fail("ORDER_NOT_FOUND");
        }


        const preview = previewResult.rows[0];


        if (
            preview.can_pay !== true ||
            preview.discount_percent === null ||
            preview.final_price === null
        ) {

            return await fail(
                "DISCOUNT_UNAVAILABLE"
            );
        }


        // Create all session bookings as paid
        // Booking trigger sets is_booked = TRUE

        const bookingResult = await client.query(`
            INSERT INTO session_booking (

                doctor_id,

                start_time,

                patient_id,

                is_paid
            )

            SELECT

                s.doctor_id,

                s.start_time,

                $3,

                TRUE

            FROM dr_session s

            JOIN UNNEST(
                $1::INT[],
                $2::TIMESTAMP[]
            ) AS selected(
                doctor_id,
                start_time
            )

                ON selected.doctor_id = s.doctor_id

                AND selected.start_time = s.start_time

            WHERE s.is_booked = FALSE

              AND s.start_time >
                  clock_timestamp()::TIMESTAMP

            ORDER BY
                s.doctor_id,
                s.start_time

            RETURNING doctor_id

        `, [
            doctorIds,
            startTimes,
            patientId
        ]);


        if (
            bookingResult.rowCount !== totalSessions
        ) {

            return await fail(
                "SESSION_NOT_AVAILABLE"
            );
        }


        // Mark package order as paid

        await client.query(`
            UPDATE package_orders

            SET is_paid = TRUE

            WHERE patient_id = $1

              AND package_id = $2

              AND order_time = $3::TIMESTAMP

              AND is_paid = FALSE

        `, [
            patientId,
            packageId,
            orderTime
        ]);


        // Record ONE health package payment
        // Submit original price before discounts

        const paymentResult = await client.query(`
            INSERT INTO payment (

                patient_id,

                price,

                type
            )

            VALUES (

                $1,

                $2,

                'HEALTH_PACKAGE'
            )

            RETURNING

                payment_id,

                patient_id,

                price,

                type,

                date::TEXT AS date

        `, [
            patientId,
            healthPackage.price
        ]);


        const payment = paymentResult.rows[0];


        // Verify actual payment matches preview

        if (
            Number(payment.price) !==
            Number(preview.final_price)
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

                package_id: packageId,

                order_time: preview.order_time,

                original_price: Number(
                    healthPackage.price
                ),

                total_sessions: totalSessions,

                departments: preview.departments,

                discount_type:
                    preview.discount_type,

                reward_discount_percent: Number(
                    preview.reward_discount_percent
                ),

                insurance_percent: Number(
                    preview.insurance_percent
                ),

                discount_percent: Number(
                    preview.discount_percent
                ),

                discount_amount: Number(
                    (
                        Number(healthPackage.price) -
                        Number(payment.price)
                    ).toFixed(2)
                ),

                paid_amount: Number(
                    payment.price
                ),

                sessions: selectedSessions.map(
                    session => ({

                        doctor_id:
                            session.doctor_id,

                        department_id:
                            session.department_id,

                        start_time:
                            session.start_time,

                        end_time:
                            session.end_time,

                        is_paid: true
                    })
                ),

                type: payment.type,

                date: payment.date,

                is_paid: true
            }
        };

    } catch (error) {

        await client.query("ROLLBACK");


        if (
            error.code === "23505" &&
            error.constraint === "session_booking_pkey"
        ) {

            return {
                status: "SESSION_NOT_AVAILABLE"
            };
        }


        if (
            error.code === "P0001" &&
            error.message === "Session is not available"
        ) {

            return {
                status: "SESSION_NOT_AVAILABLE"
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

// Purchase Health Package (Patient)

export const purchaseHealthPackage = async (
    patientId,
    packageId
) => {

    const client = await pool.connect();

    const fail = async (status) => {

        await client.query("ROLLBACK");

        return { status };
    };

    try {

        await client.query("BEGIN");


        // Check and lock health package

        const packageResult = await client.query(`
            SELECT
                package_id,
                price

            FROM health_package

            WHERE package_id = $1

            FOR SHARE
        `, [packageId]);


        if (packageResult.rowCount === 0) {

            return await fail("PACKAGE_NOT_FOUND");
        }


        // Ensure package contains at least one department

        const departmentResult = await client.query(`
            SELECT department_id

            FROM department_package

            WHERE package_id = $1

            ORDER BY department_id

            FOR SHARE
        `, [packageId]);


        if (departmentResult.rowCount === 0) {

            return await fail("EMPTY_PACKAGE");
        }


        // Check and lock patient

        const patientResult = await client.query(`
            SELECT patient_id

            FROM patient

            WHERE patient_id = $1

            FOR SHARE
        `, [patientId]);


        if (patientResult.rowCount === 0) {

            return await fail("PATIENT_NOT_FOUND");
        }


        // Insert unpaid package order

        const insertResult = await client.query(`
            INSERT INTO package_orders (

                order_time,

                patient_id,

                package_id,

                is_paid
            )

            VALUES (

                clock_timestamp()::TIMESTAMP,

                $1,

                $2,

                FALSE
            )

            RETURNING

                TO_CHAR(
                    order_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS order_time
        `, [
            patientId,
            packageId
        ]);


        const orderTime =
            insertResult.rows[0].order_time;


        // Reuse unpaid package orders query
        // Retrieve package details and estimated discounts

        const previewQuery =
            unpaidPackageOrdersQuery
                .trim()
                .replace(/;$/, "");


        const previewResult = await client.query(`
            SELECT preview.*

            FROM (
                ${previewQuery}
            ) AS preview

            WHERE preview.patient_id = $1

              AND preview.package_id = $2

              AND preview.order_time = $3
        `, [
            patientId,
            packageId,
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


        if (
            error.code === "23505" &&
            error.constraint === "package_orders_pkey"
        ) {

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

// Get Patient Package Orders (Paid & Unpaid)
export const getPatientPackageOrders = async (patientId) => {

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
        )

        SELECT
            o.package_id,

            TO_CHAR(
                o.order_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS order_time,

            pkg.price,
            pkg.total_sessions,
            pkg.departments,
            o.is_paid,

            CASE
                WHEN o.is_paid = TRUE OR pkg.price IS NULL THEN NULL
                WHEN cd.reward_discount_percent > 0 THEN cd.eligible_discount
                ELSE NULL
            END AS discount_type,

            CASE
                WHEN o.is_paid = TRUE OR pkg.price IS NULL THEN NULL
                ELSE cd.reward_discount_percent
            END AS reward_discount_percent,

            CASE
                WHEN o.is_paid = TRUE OR pkg.price IS NULL THEN NULL
                ELSE cd.insurance_percent
            END AS insurance_percent,

            CASE
                WHEN o.is_paid = TRUE OR pkg.price IS NULL THEN NULL
                ELSE cd.discount_percent
            END AS discount_percent,

            CASE
                WHEN o.is_paid = TRUE OR pkg.price IS NULL THEN NULL
                ELSE pkg.price - ROUND(
                    pkg.price * (1 - cd.discount_percent / 100),
                    2
                )
            END AS discount_amount,

            CASE
                WHEN o.is_paid = TRUE OR pkg.price IS NULL THEN NULL
                ELSE ROUND(
                    pkg.price * (1 - cd.discount_percent / 100),
                    2
                )
            END AS final_price

        FROM package_orders o

        JOIN package_details pkg
            ON o.package_id = pkg.package_id

        CROSS JOIN combined_discount cd

        WHERE o.patient_id = $1

        ORDER BY
            o.order_time DESC,
            o.package_id ASC
    `;

    const result = await pool.query(query, [patientId]);

    return {
        status: "OK",
        data: result.rows
    };
};

// Cancel Unpaid Package Order
export const cancelPackageOrder = async (
    patientId,
    packageId,
    orderTime
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // 1. Check and lock health package first (matches payPackageOrder lock order)

        const packageResult = await client.query(`
            SELECT package_id
            FROM health_package
            WHERE package_id = $1
            FOR SHARE
        `, [packageId]);


        if (packageResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "PACKAGE_NOT_FOUND";
        }


        // 2. Check and lock the patient's package order

        const orderResult = await client.query(`
            SELECT is_paid

            FROM package_orders

            WHERE patient_id = $1
              AND package_id = $2
              AND order_time = $3::TIMESTAMP

            FOR UPDATE
        `, [
            patientId,
            packageId,
            orderTime
        ]);


        if (orderResult.rowCount === 0) {

            // Distinguish missing patient vs missing order without early patient lock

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


        // 3. Lock patient after package_orders (matches payPackageOrder lock order)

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


        // Reject already-paid package orders

        if (order.is_paid) {

            await client.query("ROLLBACK");

            return "ORDER_ALREADY_PAID";
        }


        // Delete the unpaid package order

        await client.query(`
            DELETE FROM package_orders

            WHERE patient_id = $1
              AND package_id = $2
              AND order_time = $3::TIMESTAMP
              AND is_paid = FALSE
        `, [
            patientId,
            packageId,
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