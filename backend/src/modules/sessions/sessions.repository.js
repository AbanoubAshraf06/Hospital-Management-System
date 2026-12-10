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

// Update Session
export const updateSession = async (
    doctorId,
    oldStartTime,
    data
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Lock doctor

        const doctorResult = await client.query(`
            SELECT
                doctor_id,
                department_id,
                clinic_id
            FROM doctor
            WHERE doctor_id = $1
            FOR UPDATE
        `, [doctorId]);


        if (doctorResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "DOCTOR_NOT_FOUND";
        }


        // Check and lock existing session

        const sessionResult = await client.query(`
            SELECT
                is_booked,

                TO_CHAR(
                    start_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS start_time,

                TO_CHAR(
                    end_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS end_time,

                start_time > LOCALTIMESTAMP
                    AS has_not_started

            FROM dr_session

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP

            FOR UPDATE
        `, [
            doctorId,
            oldStartTime
        ]);


        if (sessionResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "SESSION_NOT_FOUND";
        }


        const session = sessionResult.rows[0];


        // Reject booked sessions

        if (session.is_booked) {

            await client.query("ROLLBACK");

            return "SESSION_BOOKED";
        }


        // Reject started or ended sessions

        if (!session.has_not_started) {

            await client.query("ROLLBACK");

            return "SESSION_ALREADY_STARTED";
        }


        // Check related records

        const relatedResult = await client.query(`
            SELECT

                EXISTS (
                    SELECT 1
                    FROM session_booking
                    WHERE doctor_id = $1
                      AND start_time = $2::TIMESTAMP
                ) AS has_booking,

                EXISTS (
                    SELECT 1
                    FROM prescription
                    WHERE dr_id = $1
                      AND start_time = $2::TIMESTAMP
                ) AS has_prescription
        `, [
            doctorId,
            oldStartTime
        ]);


        if (relatedResult.rows[0].has_booking) {

            await client.query("ROLLBACK");

            return "SESSION_BOOKED";
        }


        if (relatedResult.rows[0].has_prescription) {

            await client.query("ROLLBACK");

            return "SESSION_HAS_PRESCRIPTION";
        }


        // Check doctor eligibility

        const doctor = doctorResult.rows[0];


        if (doctor.department_id === null) {

            await client.query("ROLLBACK");

            return "NO_DEPARTMENT";
        }


        if (doctor.clinic_id === null) {

            await client.query("ROLLBACK");

            return "NO_CLINIC";
        }


        // Determine final session times

        const newStartTime =
            data.start_time ?? session.start_time;

        const newEndTime =
            data.end_time ?? session.end_time;


        // Validate final session times

        const timeResult = await client.query(`
            SELECT

                $2::TIMESTAMP > $1::TIMESTAMP
                    AS valid_duration,

                $1::TIMESTAMP > LOCALTIMESTAMP
                    AS is_future
        `, [
            newStartTime,
            newEndTime
        ]);


        if (!timeResult.rows[0].valid_duration) {

            await client.query("ROLLBACK");

            return "INVALID_DURATION";
        }


        if (!timeResult.rows[0].is_future) {

            await client.query("ROLLBACK");

            return "START_TIME_IN_PAST";
        }


        // Check overlap with other sessions

        const overlapResult = await client.query(`
            SELECT 1
            FROM dr_session

            WHERE doctor_id = $1

              AND start_time <> $2::TIMESTAMP

              AND start_time < $4::TIMESTAMP

              AND end_time > $3::TIMESTAMP

            LIMIT 1
        `, [
            doctorId,
            oldStartTime,
            newStartTime,
            newEndTime
        ]);


        if (overlapResult.rowCount > 0) {

            await client.query("ROLLBACK");

            return "SESSION_OVERLAP";
        }


        // Update session

        await client.query(`
            UPDATE dr_session

            SET
                start_time = $3::TIMESTAMP,
                end_time = $4::TIMESTAMP

            WHERE doctor_id = $1
              AND start_time = $2::TIMESTAMP
        `, [
            doctorId,
            oldStartTime,
            newStartTime,
            newEndTime
        ]);


        await client.query("COMMIT");

        return "UPDATED";

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};