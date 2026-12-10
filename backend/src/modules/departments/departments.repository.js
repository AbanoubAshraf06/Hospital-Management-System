import pool from "../../config/database.js";

export const getAllDepartments = async () => {

    const query = `
        SELECT
            department_id,
            name
        FROM department
        ORDER BY name ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};