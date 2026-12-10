import pool from "../../config/database.js";

// Get All Clinics
export const getAllClinics = async () => {

    const query = `
        SELECT
            clinic_id,
            room_num,
            floor
        FROM clinic
        ORDER BY floor ASC, room_num ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};