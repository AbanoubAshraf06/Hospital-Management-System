import pool from "../../config/database.js";

// Get All Patients
export const getAllPatients = async () => {

    const query = `
        SELECT
            user_id,
            CONCAT(fname, ' ', lname) AS fullname,
            username
        FROM users
        WHERE role = 'patient'
        ORDER BY user_id ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};