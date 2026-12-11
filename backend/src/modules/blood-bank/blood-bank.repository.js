import pool from "../../config/database.js";

// Get All Blood Bags
export const getAllBloodBags = async () => {

    const query = `
        SELECT
            bb.bag_id,
            bb.blood_type,
            TO_CHAR(bb.donation_date, 'YYYY-MM-DD') AS donation_date,
            bb.is_used,

            CASE
                WHEN ia.admit_id IS NOT NULL THEN
                    json_build_object(
                        'admit_id', ia.admit_id,
                        'admit_time', ia.admit_time,
                        'discharge_time', ia.discharge_time,
                        'severity_level', ia.severity_level,
                        'patient', CASE
                            WHEN p.patient_id IS NOT NULL THEN
                                json_build_object(
                                    'patient_id', p.patient_id,
                                    'fullname', CONCAT(pu.fname, ' ', pu.lname),
                                    'username', pu.username,
                                    'blood_type', p.blood_type
                                )
                            ELSE NULL
                        END,
                        'room', CASE
                            WHEN ir.room_id IS NOT NULL THEN
                                json_build_object(
                                    'room_id', ir.room_id,
                                    'room_num', ir.room_num,
                                    'floor', ir.floor
                                )
                            ELSE NULL
                        END,
                        'doctor', CASE
                            WHEN du.user_id IS NOT NULL THEN
                                json_build_object(
                                    'doctor_id', du.user_id,
                                    'fullname', CONCAT(du.fname, ' ', du.lname)
                                )
                            ELSE NULL
                        END
                    )
                ELSE NULL
            END AS admission

        FROM blood_bank bb

        LEFT JOIN blood_requirement br
            ON bb.bag_id = br.bag_id

        LEFT JOIN icu_admission ia
            ON br.admission_id = ia.admit_id

        LEFT JOIN patient p
            ON ia.patient_id = p.patient_id

        LEFT JOIN users pu
            ON p.patient_id = pu.user_id

        LEFT JOIN icu_room ir
            ON ia.room_id = ir.room_id

        LEFT JOIN users du
            ON ia.doctor_id = du.user_id

        ORDER BY
            bb.is_used ASC,
            bb.donation_date ASC,
            bb.bag_id ASC
    `;

    const result = await pool.query(query);

    return result.rows;
};

// Register New Blood Bag
export const createBloodBag = async (data) => {

    const query = `
        INSERT INTO blood_bank (
            blood_type,
            donation_date
        )
        VALUES (
            $1,
            COALESCE($2, CURRENT_DATE)
        )
        RETURNING
            bag_id,
            blood_type,
            TO_CHAR(donation_date, 'YYYY-MM-DD') AS donation_date,
            is_used,
            NULL AS admission
    `;

    const values = [
        data.blood_type,
        data.donation_date ?? null
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
};