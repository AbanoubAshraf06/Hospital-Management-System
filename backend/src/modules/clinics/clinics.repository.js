import pool from "../../config/database.js";

// Get All Clinics
export const getAllClinics = async () => {

    const query = `
        SELECT
            c.clinic_id,
            c.room_num,
            c.floor,

            d.doctor_id,

            CASE
                WHEN d.doctor_id IS NOT NULL
                THEN CONCAT(u.fname, ' ', u.lname)
                ELSE NULL
            END AS doctor_name

        FROM clinic c

        LEFT JOIN doctor d
            ON c.clinic_id = d.clinic_id

        LEFT JOIN users u
            ON d.doctor_id = u.user_id

        ORDER BY c.floor ASC, c.room_num ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};


// Create Clinic
export const createClinic = async (data) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Validate doctor if provided

        if (data.doctor_id != null) {

            const doctorResult = await client.query(`
                SELECT
                    doctor_id,
                    clinic_id
                FROM doctor
                WHERE doctor_id = $1
                FOR UPDATE
            `, [data.doctor_id]);


            if (doctorResult.rowCount === 0) {

                await client.query("ROLLBACK");

                return "DOCTOR_NOT_FOUND";
            }


            if (doctorResult.rows[0].clinic_id !== null) {

                await client.query("ROLLBACK");

                return "DOCTOR_ALREADY_ASSIGNED";
            }
        }


        // Create clinic

        const clinicResult = await client.query(`
            INSERT INTO clinic (
                room_num,
                floor
            )
            VALUES ($1, $2)
            RETURNING clinic_id
        `, [
            data.room_num,
            data.floor
        ]);


        const clinicId = clinicResult.rows[0].clinic_id;


        // Assign doctor if provided

        if (data.doctor_id != null) {

            await client.query(`
                UPDATE doctor
                SET clinic_id = $1
                WHERE doctor_id = $2
            `, [
                clinicId,
                data.doctor_id
            ]);
        }


        await client.query("COMMIT");

        return "CREATED";

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};


// Get Available Doctors
export const getAvailableDoctors = async () => {

    const query = `
        SELECT
            u.user_id,
            CONCAT(u.fname, ' ', u.lname) AS fullname,
            u.username

        FROM doctor d

        JOIN users u
            ON d.doctor_id = u.user_id

        WHERE d.clinic_id IS NULL
          AND u.role = 'doctor'

        ORDER BY u.fname ASC, u.lname ASC, u.user_id ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};

// Update Clinic
export const updateClinic = async (clinicId, data) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");


        // Check and lock clinic

        const clinicResult = await client.query(`
            SELECT clinic_id
            FROM clinic
            WHERE clinic_id = $1
            FOR UPDATE
        `, [clinicId]);


        if (clinicResult.rowCount === 0) {

            await client.query("ROLLBACK");

            return "CLINIC_NOT_FOUND";
        }


        // Validate doctor if a valid ID is provided

        if (data.doctor_id != null) {

            const doctorResult = await client.query(`
                SELECT
                    doctor_id,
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


            // Reject doctor assigned to another clinic

            if (
                doctor.clinic_id !== null &&
                doctor.clinic_id !== clinicId
            ) {

                await client.query("ROLLBACK");

                return "DOCTOR_ALREADY_ASSIGNED";
            }
        }


        // Update clinic location

        if (
            data.room_num !== undefined ||
            data.floor !== undefined
        ) {

            await client.query(`
                UPDATE clinic
                SET
                    room_num = COALESCE($1, room_num),
                    floor = COALESCE($2, floor)
                WHERE clinic_id = $3
            `, [
                data.room_num ?? null,
                data.floor ?? null,
                clinicId
            ]);
        }


        // Unassign current doctor

        if (data.doctor_id === null) {

            await client.query(`
                UPDATE doctor
                SET clinic_id = NULL
                WHERE clinic_id = $1
            `, [clinicId]);
        }


        // Assign or replace doctor

        else if (data.doctor_id !== undefined) {

            // Unassign previous doctor

            await client.query(`
                UPDATE doctor
                SET clinic_id = NULL
                WHERE clinic_id = $1
                  AND doctor_id <> $2
            `, [
                clinicId,
                data.doctor_id
            ]);


            // Assign selected doctor

            await client.query(`
                UPDATE doctor
                SET clinic_id = $1
                WHERE doctor_id = $2
            `, [
                clinicId,
                data.doctor_id
            ]);
        }


        await client.query("COMMIT");

        return "UPDATED";

    } catch (error) {

        await client.query("ROLLBACK");

        throw error;

    } finally {

        client.release();
    }
};

// Delete Clinic
export const deleteClinic = async (clinicId) => {

    const query = `
        DELETE FROM clinic
        WHERE clinic_id = $1
        RETURNING clinic_id
    `;

    const result = await pool.query(query, [clinicId]);

    return result.rowCount > 0;
};