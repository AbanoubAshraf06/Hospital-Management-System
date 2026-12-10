import pool from "../../config/database.js";

// Get All ICU Rooms
export const getAllICURooms = async () => {

    const query = `
        SELECT
            room_id,
            room_num,
            floor
        FROM icu_room
        ORDER BY floor ASC, room_num ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};