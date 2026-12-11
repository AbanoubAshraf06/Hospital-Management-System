import pool from "../../config/database.js";


// Get All Doctors
export const getAllDoctors = async () => {

    const query = `
        SELECT
            u.user_id,
            CONCAT(u.fname, ' ', u.lname) AS fullname,
            u.username,
            dep.name AS department

        FROM users u

        JOIN doctor d
            ON u.user_id = d.doctor_id

        LEFT JOIN department dep
            ON d.department_id = dep.department_id

        WHERE u.role = 'doctor'

        ORDER BY u.user_id ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};

// Get Doctor Details
export const getDoctorDetails = async (doctorId) => {

    const query = `
        SELECT
            u.user_id,
            u.username,
            CONCAT(u.fname, ' ', u.lname) AS fullname,
            u.email,
            u.phone,
            TO_CHAR(u.bdate, 'YYYY-MM-DD') AS bdate,
            u.gender,
            TO_CHAR(u.created_at, 'YYYY-MM-DD') AS created_at,

            d.governorate,
            d.city,
            d.street,
            d.qualification,
            TO_CHAR(d.hire_date, 'YYYY-MM-DD') AS hire_date,
            d.salary,
            d.incentives,
            d.deductions,

            -- Doctor department

            CASE
                WHEN dep.department_id IS NOT NULL
                THEN json_build_object(
                    'department_id', dep.department_id,
                    'name', dep.name
                )
                ELSE NULL
            END AS department,

            -- Doctor clinic

            CASE
                WHEN c.clinic_id IS NOT NULL
                THEN json_build_object(
                    'clinic_id', c.clinic_id,
                    'room_num', c.room_num,
                    'floor', c.floor
                )
                ELSE NULL
            END AS clinic

        FROM users u

        JOIN doctor d
            ON u.user_id = d.doctor_id

        LEFT JOIN department dep
            ON d.department_id = dep.department_id

        LEFT JOIN clinic c
            ON d.clinic_id = c.clinic_id

        WHERE u.user_id = $1
          AND u.role = 'doctor'
    `;

    const result = await pool.query(query, [doctorId]);

    return result.rows[0] || null;
};


// Update Doctor Professional
export const updateDoctorProfessional = async (
    doctorId,
    data
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        // Check doctor existence

        const doctorResult = await client.query(`
            SELECT department_id
            FROM doctor
            WHERE doctor_id = $1
            FOR UPDATE
        `, [doctorId]);

        if (doctorResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "NOT_FOUND";
        }

        const currentDepartmentId =
            doctorResult.rows[0].department_id;

        // Check whether the department is changing

        if (
            data.department_id !== undefined &&
            data.department_id !== currentDepartmentId &&
            currentDepartmentId !== null
        ) {

            const departmentResult = await client.query(`
                SELECT manager_dr_id
                FROM department
                WHERE department_id = $1
                FOR UPDATE
            `, [currentDepartmentId]);

            if (
                departmentResult.rows[0]?.manager_dr_id === doctorId
            ) {

                await client.query("ROLLBACK");

                return "DEPARTMENT_MANAGER";
            }
        }

        // Update professional information
        const allowedFields = [
            "qualification",
            "salary",
            "incentives",
            "deductions",
            "hire_date",
            "department_id"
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

        values.push(doctorId);

        const query = `
            UPDATE doctor
            SET ${fields.join(", ")}
            WHERE doctor_id = $${values.length}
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

// Get Own Doctor Profile
export const getDoctorProfile = async (doctorId) => {

    const query = `
        SELECT
            u.user_id,
            u.username,
            u.fname,
            u.lname,
            CONCAT(u.fname, ' ', u.lname) AS fullname,
            u.email,
            u.phone,
            TO_CHAR(u.bdate, 'YYYY-MM-DD') AS bdate,
            u.gender,
            TO_CHAR(u.created_at, 'YYYY-MM-DD') AS created_at,

            d.governorate,
            d.city,
            d.street,
            d.qualification,
            TO_CHAR(d.hire_date, 'YYYY-MM-DD') AS hire_date,
            d.salary,
            d.incentives,
            d.deductions,

            CASE
                WHEN dep.department_id IS NOT NULL
                THEN json_build_object(
                    'department_id', dep.department_id,
                    'name', dep.name,
                    'is_manager', (dep.manager_dr_id = d.doctor_id)
                )
                ELSE NULL
            END AS department,

            CASE
                WHEN c.clinic_id IS NOT NULL
                THEN json_build_object(
                    'clinic_id', c.clinic_id,
                    'room_num', c.room_num,
                    'floor', c.floor
                )
                ELSE NULL
            END AS clinic

        FROM users u

        JOIN doctor d
            ON u.user_id = d.doctor_id

        LEFT JOIN department dep
            ON d.department_id = dep.department_id

        LEFT JOIN clinic c
            ON d.clinic_id = c.clinic_id

        WHERE u.user_id = $1
          AND u.role = 'doctor'
    `;

    const result = await pool.query(query, [doctorId]);

    return result.rows[0] || null;
};

// Update Own Doctor Profile
export const updateDoctorProfile = async (
    doctorId,
    userUpdates,
    doctorUpdates
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        const userEntries = Object.entries(userUpdates);

        if (userEntries.length > 0) {

            const userValues = [doctorId];

            const userSetClauses = userEntries.map(([key, value]) => {
                userValues.push(value);
                return `${key} = $${userValues.length}`;
            });

            await client.query(
                `
                UPDATE users
                SET ${userSetClauses.join(", ")}
                WHERE user_id = $1
                  AND role = 'doctor'
                `,
                userValues
            );
        }

        const doctorEntries = Object.entries(doctorUpdates);

        if (doctorEntries.length > 0) {

            const doctorValues = [doctorId];

            const doctorSetClauses = doctorEntries.map(([key, value]) => {
                doctorValues.push(value);
                return `${key} = $${doctorValues.length}`;
            });

            await client.query(
                `
                UPDATE doctor
                SET ${doctorSetClauses.join(", ")}
                WHERE doctor_id = $1
                `,
                doctorValues
            );
        }

        await client.query("COMMIT");

    } catch (error) {

        await client.query("ROLLBACK");
        throw error;

    } finally {

        client.release();
    }

    return getDoctorProfile(doctorId);
};