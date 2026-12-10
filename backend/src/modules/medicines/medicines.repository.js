import pool from "../../config/database.js";


// Get All Medicines
export const getAllMedicines = async () => {

    const query = `
        SELECT
            medicine_id,
            name,
            price,
            category,
            is_available
        FROM medicines
        ORDER BY medicine_id ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};