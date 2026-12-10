import pool from "../../config/database.js";

export const getAllInsurance = async () => {

    const query = `
        SELECT
            insurance_id,
            company_name
        FROM insurance
        ORDER BY company_name ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};