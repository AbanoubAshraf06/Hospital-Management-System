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

// Create Medicine
export const createMedicine = async (data) => {

    const query = `
        INSERT INTO medicines (
            name,
            price,
            category,
            is_available
        )

        VALUES ($1, $2, $3, $4)

        RETURNING
            medicine_id,
            name,
            price,
            category,
            is_available
    `;

    const result = await pool.query(query, [
        data.name,
        data.price,
        data.category,
        data.is_available
    ]);

    return result.rows[0];
};


// Update Medicine
export const updateMedicine = async (medicineId, data) => {

    const query = `
        UPDATE medicines

        SET
            name = COALESCE($2, name),
            price = COALESCE($3, price),
            category = COALESCE($4, category),
            is_available = COALESCE($5, is_available)

        WHERE medicine_id = $1

        RETURNING medicine_id
    `;

    const result = await pool.query(query, [
        medicineId,
        data.name ?? null,
        data.price ?? null,
        data.category ?? null,
        data.is_available ?? null
    ]);

    return result.rowCount > 0;
};