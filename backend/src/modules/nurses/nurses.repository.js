import pool from "../../config/database.js";

// Get All Nurses
export const getAllNurses = async () => {

    const query = `
        SELECT
            user_id,
            CONCAT(fname, ' ', lname) AS fullname,
            username
        FROM users
        WHERE role = 'nurse'
        ORDER BY user_id ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};

// Get Nurse Details
export const getNurseDetails = async (nurseId) => {

    const query = `
        SELECT
            u.user_id,
            CONCAT(u.fname, ' ', u.lname) AS fullname,
            u.username,
            u.email,
            u.phone,
            TO_CHAR(u.bdate, 'YYYY-MM-DD') AS bdate,
            u.gender,

            TO_CHAR(n.hire_date, 'YYYY-MM-DD') AS hire_date,

            n.governorate,
            n.city,
            n.street,

            TO_CHAR(u.created_at, 'YYYY-MM-DD') AS created_at,

            n.salary,
            n.incentives,
            n.deductions,

            CASE
                WHEN ir.room_id IS NOT NULL THEN
                    json_build_object(
                        'room_id', ir.room_id,
                        'room_num', ir.room_num,
                        'floor', ir.floor
                    )
                ELSE NULL
            END AS location

        FROM users u

        JOIN nurse n
            ON u.user_id = n.nurse_id

        LEFT JOIN icu_room ir
            ON n.room_id = ir.room_id

        WHERE u.user_id = $1
          AND u.role = 'nurse'
    `;

    const result = await pool.query(query, [nurseId]);

    return result.rows[0] || null;
};


// Update Nurse Professional
export const updateNurseProfessional = async (nurseId, data) => {

    const allowedFields = [
        "salary",
        "incentives",
        "deductions",
        "hire_date",
        "room_id"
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

    values.push(nurseId);

    const query = `
        UPDATE nurse
        SET ${fields.join(", ")}
        WHERE nurse_id = $${values.length}
        RETURNING nurse_id
    `;

    const result = await pool.query(query, values);

    return result.rowCount > 0;
};

// Get Own Nurse Profile
export const getNurseProfile = async (nurseId) => {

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

            n.governorate,
            n.city,
            n.street,
            TO_CHAR(n.hire_date, 'YYYY-MM-DD') AS hire_date,
            n.salary,
            n.incentives,
            n.deductions,

            CASE
                WHEN ir.room_id IS NOT NULL THEN
                    json_build_object(
                        'room_id', ir.room_id,
                        'room_num', ir.room_num,
                        'floor', ir.floor
                    )
                ELSE NULL
            END AS location

        FROM users u

        JOIN nurse n
            ON u.user_id = n.nurse_id

        LEFT JOIN icu_room ir
            ON n.room_id = ir.room_id

        WHERE u.user_id = $1
          AND u.role = 'nurse'
    `;

    const result = await pool.query(query, [nurseId]);

    return result.rows[0] || null;
};