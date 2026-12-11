import pool from "../../config/database.js";

// Get All Insurance Companies
export const getAllInsurance = async () => {

    const query = `
        SELECT
            insurance_id,
            company_name,
            company_email,
            coverage_percent
        FROM insurance
        ORDER BY company_name ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};


// Create Insurance Company
export const createInsurance = async (data) => {

    const query = `
        INSERT INTO insurance (
            company_name,
            company_email,
            coverage_percent
        )
        VALUES ($1, $2, $3)

        RETURNING
            insurance_id,
            company_name,
            company_email,
            coverage_percent
    `;

    const result = await pool.query(query, [
        data.company_name,
        data.company_email ?? null,
        data.coverage_percent
    ]);

    return result.rows[0];
};


// Update Insurance Company
export const updateInsurance = async (insuranceId, data) => {

    const query = `
        UPDATE insurance

        SET
            company_name = COALESCE($2, company_name),

            company_email = CASE
                WHEN $3::BOOLEAN THEN $4::VARCHAR
                ELSE company_email
            END,

            coverage_percent = COALESCE($5, coverage_percent)

        WHERE insurance_id = $1

        RETURNING insurance_id
    `;

    const result = await pool.query(query, [
        insuranceId,
        data.company_name ?? null,
        data.company_email !== undefined,
        data.company_email ?? null,
        data.coverage_percent ?? null
    ]);

    return result.rowCount > 0;
};


// Delete Insurance Company
export const deleteInsurance = async (insuranceId) => {

    const query = `
        DELETE FROM insurance

        WHERE insurance_id = $1

        RETURNING insurance_id
    `;

    const result = await pool.query(query, [
        insuranceId
    ]);

    return result.rowCount > 0;
};