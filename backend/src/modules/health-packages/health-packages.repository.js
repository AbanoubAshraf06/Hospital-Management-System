import pool from "../../config/database.js";

// Get All Health Packages
export const getAllHealthPackages = async () => {

    const query = `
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

        ORDER BY hp.package_id ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};

// Create Health Package
export const createHealthPackage = async (data) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Extract department IDs

        const departmentIds = data.departments.map(
            department => department.department_id
        );


        // Validate departments

        const departmentsResult = await client.query(`
            SELECT
                department_id,
                name

            FROM department

            WHERE department_id = ANY($1::INT[])

            ORDER BY department_id

            FOR KEY SHARE
        `, [departmentIds]);


        if (departmentsResult.rowCount !== departmentIds.length) {

            await client.query("ROLLBACK");

            return {
                status: "DEPARTMENT_NOT_FOUND"
            };
        }


        // Create health package

        const packageResult = await client.query(`
            INSERT INTO health_package (
                price
            )

            VALUES ($1)

            RETURNING
                package_id,
                price
        `, [data.price]);


        const healthPackage = packageResult.rows[0];


        // Extract quantities

        const quantities = data.departments.map(
            department => department.quantity
        );


        // Insert all package departments

        await client.query(`
            INSERT INTO department_package (
                package_id,
                department_id,
                quantity
            )

            SELECT
                $1,
                item.department_id,
                item.quantity

            FROM UNNEST(
                $2::INT[],
                $3::INT[]
            ) AS item(department_id, quantity)
        `, [
            healthPackage.package_id,
            departmentIds,
            quantities
        ]);


        // Prepare response departments

        const departments = departmentsResult.rows.map(
            department => ({

                department_id: department.department_id,

                name: department.name,

                quantity: data.departments.find(
                    item =>
                        item.department_id === department.department_id
                ).quantity

            })
        );


        const totalSessions = data.departments.reduce(
            (total, department) => total + department.quantity,
            0
        );


        await client.query("COMMIT");


        return {

            status: "CREATED",

            data: {

                package_id: healthPackage.package_id,

                price: Number(healthPackage.price),

                total_sessions: totalSessions,

                departments

            }

        };

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};

// Update Health Package Price
export const updateHealthPackage = async (packageId, price) => {

    const query = `
        UPDATE health_package

        SET price = $2

        WHERE package_id = $1

        RETURNING package_id
    `;

    const result = await pool.query(query, [
        packageId,
        price
    ]);

    return result.rowCount > 0;
};


// Delete Health Package
export const deleteHealthPackage = async (packageId) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        // Check and lock health package

        const packageResult = await client.query(`
            SELECT package_id
            FROM health_package
            WHERE package_id = $1
            FOR UPDATE
        `, [packageId]);


        if (packageResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return {
                status: "PACKAGE_NOT_FOUND"
            };
        }


        // Check existing patient orders

        const ordersResult = await client.query(`
                SELECT EXISTS (
                SELECT 1
                FROM package_orders
                WHERE package_id = $1
                    AND is_paid = FALSE
                ) AS has_orders
            `, [packageId]);


        if (ordersResult.rows[0].has_orders) {

            await client.query("ROLLBACK");

            return {
                status: "PACKAGE_HAS_ORDERS"
            };
        }


        // Delete package

        await client.query(`
            DELETE FROM health_package
            WHERE package_id = $1
        `, [packageId]);


        await client.query("COMMIT");


        return {
            status: "DELETED"
        };

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};