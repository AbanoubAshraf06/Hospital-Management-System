import pool from "../../config/database.js";

// Get All Patients
export const getAllPatients = async () => {

    const query = `
        SELECT
            user_id,
            CONCAT(fname, ' ', lname) AS fullname,
            username
        FROM users
        WHERE role = 'patient'
        ORDER BY user_id ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};

// Get Patient Details
export const getPatientDetails = async (patientId) => {

    const query = `
        WITH paid AS (

            SELECT COALESCE(SUM(price), 0) AS total_paid

            FROM payment

            WHERE patient_id = $1

        ),

        patient_coverage AS (

            SELECT COALESCE(

                (
                    SELECT i.coverage_percent

                    FROM patient_insurance pi

                    JOIN insurance i
                        ON pi.insurance_id = i.insurance_id

                    WHERE pi.patient_id = $1
                ),

                0

            ) AS insurance_percent

        ),

        unpaid_items AS (

            -- Unpaid sessions

            SELECT dep.price AS amount

            FROM session_booking sb

            JOIN doctor d
                ON sb.doctor_id = d.doctor_id

            LEFT JOIN department dep
                ON d.department_id = dep.department_id

            WHERE sb.patient_id = $1
              AND sb.is_paid = FALSE

            UNION ALL

            -- Unpaid medicine orders

            SELECT m.price * mo.quantity AS amount

            FROM medicine_orders mo

            JOIN medicines m
                ON mo.medicine_id = m.medicine_id

            WHERE mo.patient_id = $1
              AND mo.is_paid = FALSE

            UNION ALL

            -- Unpaid health packages

            SELECT hp.price AS amount

            FROM package_orders po

            JOIN health_package hp
                ON po.package_id = hp.package_id

            WHERE po.patient_id = $1
              AND po.is_paid = FALSE

            UNION ALL

            -- Active ICU admissions

            SELECT
                GREATEST(
                    1,
                    CEIL(
                        EXTRACT(EPOCH FROM (
                            LOCALTIMESTAMP - ia.admit_time
                        )) / 86400
                    )
                ) * ir.price_per_day AS amount

            FROM icu_admission ia

            LEFT JOIN icu_room ir
                ON ia.room_id = ir.room_id

            WHERE ia.patient_id = $1
              AND ia.discharge_time IS NULL

        ),

        unpaid AS (

            SELECT

                CASE

                    WHEN COUNT(*) FILTER (
                        WHERE amount IS NULL
                    ) > 0

                    THEN NULL

                    ELSE COALESCE(

                        SUM(
                            ROUND(
                                amount * (
                                    1 - pc.insurance_percent / 100
                                ),
                                2
                            )
                        ),

                        0

                    )

                END AS remaining_fees

            FROM unpaid_items

            CROSS JOIN patient_coverage pc

        )

        SELECT
            u.user_id,
            u.username,
            CONCAT(u.fname, ' ', u.lname) AS fullname,
            u.email,
            u.phone,
            TO_CHAR(u.bdate, 'YYYY-MM-DD') AS bdate,
            u.gender,
            TO_CHAR(u.created_at, 'YYYY-MM-DD') AS created_at,

            p.governorate,
            p.city,
            p.street,
            p.blood_type,
            p.emergency_phone,

            -- Patient insurance

            CASE

                WHEN i.insurance_id IS NOT NULL

                THEN json_build_object(
                    'insurance_id', i.insurance_id,
                    'company_name', i.company_name,
                    'coverage_percent', i.coverage_percent
                )

                ELSE NULL

            END AS insurance,

            -- Financial summary

            paid.total_paid + unpaid.remaining_fees
                AS total_fees,

            paid.total_paid,

            unpaid.remaining_fees

        FROM users u

        JOIN patient p
            ON u.user_id = p.patient_id

        LEFT JOIN patient_insurance pi
            ON p.patient_id = pi.patient_id

        LEFT JOIN insurance i
            ON pi.insurance_id = i.insurance_id

        CROSS JOIN paid

        CROSS JOIN unpaid

        WHERE u.user_id = $1
          AND u.role = 'patient'
    `;

    const result = await pool.query(query, [patientId]);

    return result.rows[0] || null;
};


// Assign Patient Insurance
export const assignPatientInsurance = async (
    patientId,
    insuranceId
) => {

    const query = `
        INSERT INTO patient_insurance (
            patient_id,
            insurance_id
        )
        VALUES ($1, $2)

        ON CONFLICT (patient_id)

        DO UPDATE SET
            insurance_id = EXCLUDED.insurance_id
    `;

    await pool.query(query, [
        patientId,
        insuranceId
    ]);
};

// Remove Patient Insurance
export const removePatientInsurance = async (patientId) => {

    const query = `
        WITH removed AS (

            DELETE FROM patient_insurance
            WHERE patient_id = $1
            RETURNING patient_id

        )

        SELECT
            EXISTS (
                SELECT 1
                FROM patient
                WHERE patient_id = $1
            ) AS patient_exists,

            EXISTS (
                SELECT 1
                FROM removed
            ) AS insurance_removed
    `;

    const result = await pool.query(query, [patientId]);

    return result.rows[0];
};

// Get Patient Profile 
export const getPatientProfile = async (patientId) => {

    const query = `
        SELECT
            u.user_id,
            u.username,
            u.fname,
            u.lname,
            CONCAT(u.fname, ' ', u.lname) AS fullname,
            u.email,
            u.phone,
            TO_CHAR(u.bdate, 'YYYY-MM-DD') AS bdate,
            u.gender,
            TO_CHAR(u.created_at, 'YYYY-MM-DD') AS created_at,

            p.governorate,
            p.city,
            p.street,
            p.blood_type,
            p.emergency_phone,

            CASE
                WHEN i.insurance_id IS NOT NULL
                THEN json_build_object(
                    'insurance_id', i.insurance_id,
                    'company_name', i.company_name,
                    'coverage_percent', i.coverage_percent
                )
                ELSE NULL
            END AS insurance

        FROM users u

        JOIN patient p
            ON u.user_id = p.patient_id

        LEFT JOIN patient_insurance pi
            ON p.patient_id = pi.patient_id

        LEFT JOIN insurance i
            ON pi.insurance_id = i.insurance_id

        WHERE u.user_id = $1
          AND u.role = 'patient'
    `;

    const result = await pool.query(query, [patientId]);

    return result.rows[0] || null;
};

// Update Patient Profile
export const updatePatientProfile = async (
    patientId,
    userUpdates,
    patientUpdates
) => {

    const client = await pool.connect();

    try {

        await client.query("BEGIN");

        const userEntries = Object.entries(userUpdates);

        if (userEntries.length > 0) {

            const userValues = [patientId];

            const userSetClauses = userEntries.map(([key, value]) => {
                userValues.push(value);
                return `${key} = $${userValues.length}`;
            });

            await client.query(
                `
                UPDATE users
                SET ${userSetClauses.join(", ")}
                WHERE user_id = $1
                  AND role = 'patient'
                `,
                userValues
            );
        }

        const patientEntries = Object.entries(patientUpdates);

        if (patientEntries.length > 0) {

            const patientValues = [patientId];

            const patientSetClauses = patientEntries.map(([key, value]) => {
                patientValues.push(value);
                return `${key} = $${patientValues.length}`;
            });

            await client.query(
                `
                UPDATE patient
                SET ${patientSetClauses.join(", ")}
                WHERE patient_id = $1
                `,
                patientValues
            );
        }

        await client.query("COMMIT");

    } catch (error) {

        await client.query("ROLLBACK");
        throw error;

    } finally {

        client.release();
    }

    return getPatientProfile(patientId);
};

// Get Own Patient Insurance
export const getPatientInsurance = async (patientId) => {

    const query = `
        SELECT
            p.patient_id,
            i.insurance_id,
            i.company_name,
            i.company_email,
            i.coverage_percent
        FROM users u

        JOIN patient p
            ON u.user_id = p.patient_id

        LEFT JOIN patient_insurance pi
            ON p.patient_id = pi.patient_id

        LEFT JOIN insurance i
            ON pi.insurance_id = i.insurance_id

        WHERE u.user_id = $1
          AND u.role = 'patient'
    `;

    const result = await pool.query(query, [patientId]);

    return result.rows[0] || null;
};

// Get Own Patient Medical Record
export const getPatientMedicalRecord = async (patientId) => {

    const query = `
        SELECT
            p.patient_id,
            p.blood_type,
            p.emergency_phone,

            COALESCE(
                (
                    SELECT ARRAY_AGG(pa.name ORDER BY pa.name ASC)
                    FROM patient_allergies pa
                    WHERE pa.patient_id = p.patient_id
                ),
                '{}'
            ) AS allergies,

            COALESCE(
                (
                    SELECT ARRAY_AGG(pcd.name ORDER BY pcd.name ASC)
                    FROM patient_chronic_diseases pcd
                    WHERE pcd.patient_id = p.patient_id
                ),
                '{}'
            ) AS chronic_diseases,

            COALESCE(
                (
                    SELECT ARRAY_AGG(pps.name ORDER BY pps.name ASC)
                    FROM patient_previous_surgeries pps
                    WHERE pps.patient_id = p.patient_id
                ),
                '{}'
            ) AS previous_surgeries,

            COALESCE(
                (
                    SELECT ARRAY_AGG(pcm.name ORDER BY pcm.name ASC)
                    FROM patient_current_medications pcm
                    WHERE pcm.patient_id = p.patient_id
                ),
                '{}'
            ) AS current_medications

        FROM users u

        JOIN patient p
            ON u.user_id = p.patient_id

        WHERE u.user_id = $1
          AND u.role = 'patient'
    `;

    const result = await pool.query(query, [patientId]);

    return result.rows[0] || null;
};