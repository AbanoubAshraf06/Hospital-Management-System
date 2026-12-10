import pool from "../../config/database.js";

// Get All Departments
export const getAllDepartments = async () => {

    const query = `
        SELECT
            dep.department_id,
            dep.name,
            dep.price,

            CASE
                WHEN u.user_id IS NOT NULL THEN
                    json_build_object(
                        'user_id', u.user_id,
                        'fullname', CONCAT(u.fname, ' ', u.lname),
                        'username', u.username
                    )
                ELSE NULL
            END AS manager,

            (
                SELECT COUNT(*)::INT
                FROM doctor d
                WHERE d.department_id = dep.department_id
            ) AS doctors_count

        FROM department dep

        LEFT JOIN doctor m
            ON dep.manager_dr_id = m.doctor_id

        LEFT JOIN users u
            ON m.doctor_id = u.user_id

        ORDER BY dep.name ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};

// Create Department
export const createDepartment = async (data) => {

    const query = `
        INSERT INTO department (
            name,
            price
        )
        VALUES ($1, $2)
    `;

    await pool.query(query, [
        data.name,
        data.price
    ]);
};


// Update Department
export const updateDepartment = async (departmentId, data) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        let manager = null;

        // Lock the selected doctor first

        if (
            data.manager_dr_id !== undefined &&
            data.manager_dr_id !== null
        ) {

            const doctorResult = await client.query(`
                SELECT
                    doctor_id,
                    department_id
                FROM doctor
                WHERE doctor_id = $1
                FOR UPDATE
            `, [data.manager_dr_id]);

            manager = doctorResult.rows[0] || null;
        }


        // Check and lock department

        const departmentResult = await client.query(`
            SELECT department_id
            FROM department
            WHERE department_id = $1
            FOR UPDATE
        `, [departmentId]);

        if (departmentResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "DEPARTMENT_NOT_FOUND";
        }


        // Validate selected manager

        if (
            data.manager_dr_id !== undefined &&
            data.manager_dr_id !== null
        ) {

            if (!manager) {

                await client.query("ROLLBACK");

                return "DOCTOR_NOT_FOUND";
            }

            if (manager.department_id !== departmentId) {

                await client.query("ROLLBACK");

                return "INVALID_MANAGER_DEPARTMENT";
            }
        }


        // Build partial update

        const allowedFields = [
            "name",
            "price",
            "manager_dr_id"
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {

            if (data[field] !== undefined) {

                values.push(data[field]);

                fields.push(
                    `${field} = $${values.length}`
                );
            }
        }

        values.push(departmentId);

        const query = `
            UPDATE department
            SET ${fields.join(", ")}
            WHERE department_id = $${values.length}
        `;

        await client.query(query, values);

        await client.query("COMMIT");

        return "UPDATED";

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};


// Get Department Doctors
export const getDepartmentDoctors = async (departmentId) => {

    const query = `
        SELECT
            dep.department_id,

            COALESCE(

                json_agg(

                    json_build_object(
                        'user_id', u.user_id,
                        'fullname', CONCAT(u.fname, ' ', u.lname),
                        'username', u.username
                    )

                    ORDER BY u.fname, u.lname, u.user_id

                ) FILTER (WHERE u.user_id IS NOT NULL),

                '[]'::json

            ) AS doctors

        FROM department dep

        LEFT JOIN doctor d
            ON dep.department_id = d.department_id

        LEFT JOIN users u
            ON d.doctor_id = u.user_id

        WHERE dep.department_id = $1

        GROUP BY dep.department_id
    `;

    const result = await pool.query(query, [departmentId]);

    return result.rows[0] || null;
};

// Delete Department
export const deleteDepartment = async (departmentId) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Check and lock department

        const departmentResult = await client.query(`
            SELECT
                department_id,
                manager_dr_id
            FROM department
            WHERE department_id = $1
            FOR UPDATE
        `, [departmentId]);

        if (departmentResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "NOT_FOUND";
        }


        // Check related records

        const relatedResult = await client.query(`
            SELECT

                EXISTS (
                    SELECT 1
                    FROM doctor
                    WHERE department_id = $1
                ) AS has_doctors,

                EXISTS (
                    SELECT 1
                    FROM department_package
                    WHERE department_id = $1
                ) AS has_packages

        `, [departmentId]);


        const department = departmentResult.rows[0];

        const related = relatedResult.rows[0];


        // Reject if department has doctors or manager

        if (
            related.has_doctors ||
            department.manager_dr_id !== null
        ) {

            await client.query("ROLLBACK");

            return "HAS_DOCTORS";
        }


        // Reject if department is used in packages

        if (related.has_packages) {

            await client.query("ROLLBACK");

            return "HAS_PACKAGES";
        }


        // Delete department

        await client.query(`
            DELETE FROM department
            WHERE department_id = $1
        `, [departmentId]);


        await client.query("COMMIT");

        return "DELETED";

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};