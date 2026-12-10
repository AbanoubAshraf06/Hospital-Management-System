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