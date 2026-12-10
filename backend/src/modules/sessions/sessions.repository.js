import pool from "../../config/database.js";

// Get All Sessions
export const getAllSessions = async () => {

    const query = `
        SELECT
            s.doctor_id,

            CONCAT(u.fname, ' ', u.lname) AS doctor_name,

            s.is_booked,

            TO_CHAR(
                s.start_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS start_time,

            TO_CHAR(
                s.end_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS end_time,

            dep.price

        FROM dr_session s

        JOIN doctor d
            ON s.doctor_id = d.doctor_id

        JOIN users u
            ON d.doctor_id = u.user_id

        LEFT JOIN department dep
            ON d.department_id = dep.department_id

        ORDER BY s.start_time DESC, s.doctor_id ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};

// Create Session
export const createSession = async (data) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Check and lock doctor

        const doctorResult = await client.query(`
            SELECT
                doctor_id,
                department_id,
                clinic_id
            FROM doctor
            WHERE doctor_id = $1
            FOR UPDATE
        `, [data.doctor_id]);


        if (doctorResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "DOCTOR_NOT_FOUND";
        }


        const doctor = doctorResult.rows[0];


        // Check department assignment

        if (doctor.department_id === null) {

            await client.query("ROLLBACK");

            return "NO_DEPARTMENT";
        }


        // Check clinic assignment

        if (doctor.clinic_id === null) {

            await client.query("ROLLBACK");

            return "NO_CLINIC";
        }


        // Validate session times

        const timeResult = await client.query(`
            SELECT
                $2::TIMESTAMP > $1::TIMESTAMP
                    AS valid_duration,

                $1::TIMESTAMP > LOCALTIMESTAMP
                    AS is_future
        `, [
            data.start_time,
            data.end_time
        ]);


        if (!timeResult.rows[0].valid_duration) {

            await client.query("ROLLBACK");

            return "INVALID_DURATION";
        }


        if (!timeResult.rows[0].is_future) {

            await client.query("ROLLBACK");

            return "START_TIME_IN_PAST";
        }


        // Check overlapping sessions

        const overlapResult = await client.query(`
            SELECT 1
            FROM dr_session
            WHERE doctor_id = $1
              AND start_time < $3::TIMESTAMP
              AND end_time > $2::TIMESTAMP
            LIMIT 1
        `, [
            data.doctor_id,
            data.start_time,
            data.end_time
        ]);


        if (overlapResult.rowCount > 0) {

            await client.query("ROLLBACK");

            return "SESSION_OVERLAP";
        }


        // Create session

        await client.query(`
            INSERT INTO dr_session (
                doctor_id,
                start_time,
                end_time
            )
            VALUES (
                $1,
                $2::TIMESTAMP,
                $3::TIMESTAMP
            )
        `, [
            data.doctor_id,
            data.start_time,
            data.end_time
        ]);


        await client.query("COMMIT");

        return "CREATED";

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};