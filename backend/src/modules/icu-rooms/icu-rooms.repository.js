import pool from "../../config/database.js";

// Get All ICU Rooms
export const getIcuRooms = async () => {

    const result = await pool.query(`
        SELECT
            r.room_id,
            r.room_num,
            r.floor,
            r.capacity,
            r.busy_beds,

            r.capacity - r.busy_beds
                AS available_beds,

            r.price_per_day,

            COUNT(n.nurse_id)::INT
                AS nurses_count,

            COALESCE(
                JSON_AGG(
                    JSON_BUILD_OBJECT(
                        'nurse_id', n.nurse_id,
                        'fullname',
                            CONCAT(u.fname, ' ', u.lname)
                    )
                    ORDER BY u.fname, u.lname, n.nurse_id
                ) FILTER (
                    WHERE n.nurse_id IS NOT NULL
                ),
                '[]'::JSON
            ) AS nurses

        FROM icu_room r

        LEFT JOIN nurse n
            ON r.room_id = n.room_id

        LEFT JOIN users u
            ON n.nurse_id = u.user_id

        GROUP BY
            r.room_id,
            r.room_num,
            r.floor,
            r.capacity,
            r.busy_beds,
            r.price_per_day

        ORDER BY
            r.floor ASC,
            r.room_num ASC
    `);

    return result.rows;
};


// Create ICU Room
export const createIcuRoom = async (data) => {

    const result = await pool.query(`

        INSERT INTO icu_room (
            room_num,
            floor,
            capacity,
            price_per_day
        )

        VALUES ($1, $2, $3, $4)

        ON CONFLICT (room_num, floor)
        DO NOTHING

        RETURNING
            room_id,
            room_num,
            floor,
            capacity,
            busy_beds,
            capacity - busy_beds AS available_beds,
            price_per_day

    `, [
        data.room_num,
        data.floor,
        data.capacity,
        data.price_per_day
    ]);

    return result.rows[0] ?? null;
};


// Update ICU Room
export const updateIcuRoom = async (roomId, data) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Check and lock ICU room
        const roomResult = await client.query(`

            SELECT
                room_id,
                busy_beds

            FROM icu_room

            WHERE room_id = $1

            FOR UPDATE

        `, [roomId]);


        if (roomResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "ROOM_NOT_FOUND";
        }


        const room = roomResult.rows[0];


        // Validate new capacity
        if (
            data.capacity !== undefined &&
            data.capacity < room.busy_beds
        ) {

            await client.query("ROLLBACK");

            return "INVALID_CAPACITY";
        }


        // Update ICU room
        await client.query(`

            UPDATE icu_room

            SET
                room_num = COALESCE($1, room_num),

                floor = COALESCE($2, floor),

                capacity = COALESCE($3, capacity),

                price_per_day = COALESCE(
                    $4,
                    price_per_day
                )

            WHERE room_id = $5

        `, [
            data.room_num ?? null,
            data.floor ?? null,
            data.capacity ?? null,
            data.price_per_day ?? null,
            roomId
        ]);


        await client.query("COMMIT");

        return "UPDATED";


    } catch (error) {

        await client.query("ROLLBACK");


        // Duplicate room number on the same floor
        if (error.code === "23505") {

            return "DUPLICATE_ROOM";
        }


        throw error;

    } finally {

        client.release();

    }
};


// Delete ICU Room
export const deleteIcuRoom = async (roomId) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Check and lock ICU room
        const roomResult = await client.query(`

            SELECT
                room_id,
                busy_beds

            FROM icu_room

            WHERE room_id = $1

            FOR UPDATE

        `, [roomId]);


        // Check room existence
        if (roomResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "ROOM_NOT_FOUND";
        }


        const room = roomResult.rows[0];


        // Check occupied beds
        if (room.busy_beds > 0) {

            await client.query("ROLLBACK");

            return "ROOM_OCCUPIED";
        }


        // Check active admissions
        const admissionResult = await client.query(`

            SELECT EXISTS (

                SELECT 1

                FROM icu_admission

                WHERE room_id = $1
                  AND discharge_time IS NULL

            ) AS has_active_admissions

        `, [roomId]);


        if (admissionResult.rows[0].has_active_admissions) {

            await client.query("ROLLBACK");

            return "HAS_ACTIVE_ADMISSIONS";
        }


        // Delete ICU room
        // Assigned nurses and discharged admissions
        // are automatically unlinked by ON DELETE SET NULL

        await client.query(`

            DELETE FROM icu_room

            WHERE room_id = $1

        `, [roomId]);


        await client.query("COMMIT");

        return "DELETED";


    } catch (error) {

        await client.query("ROLLBACK");


        if (
            error.code === "40P01" ||
            error.code === "40001"
        ) {

            return "CONCURRENT_UPDATE";
        }


        throw error;

    } finally {

        client.release();

    }
};


// Get ICU Rooms for Doctor
export const getDoctorICURooms = async () => {

    const result = await pool.query(`

        SELECT

            room_id,

            room_num,

            floor,

            capacity,

            busy_beds,

            (capacity - busy_beds)
                AS available_beds,

            price_per_day,

            (busy_beds < capacity)
                AS is_available

        FROM icu_room

        ORDER BY
            floor ASC,
            room_num ASC

    `);

    return result.rows;

};