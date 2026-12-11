import pool from "../../config/database.js";

// Get All ICU Admissions
export const getAllIcuAdmissions = async () => {

    const result = await pool.query(`

        SELECT
            ia.admit_id,

            ia.patient_id,

            CASE
                WHEN pu.user_id IS NOT NULL
                THEN CONCAT(pu.fname, ' ', pu.lname)
                ELSE NULL
            END AS patient_name,

            ia.doctor_id,

            CASE
                WHEN du.user_id IS NOT NULL
                THEN CONCAT(du.fname, ' ', du.lname)
                ELSE NULL
            END AS doctor_name,

            ia.room_id,
            ir.room_num,
            ir.floor,

            TO_CHAR(
                ia.admit_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS admit_time,

            TO_CHAR(
                ia.discharge_time,
                'YYYY-MM-DD"T"HH24:MI:SS.US'
            ) AS discharge_time,

            ia.severity_level,

            ia.discharge_time IS NULL AS is_active

        FROM icu_admission ia

        LEFT JOIN users pu
            ON ia.patient_id = pu.user_id

        LEFT JOIN users du
            ON ia.doctor_id = du.user_id

        LEFT JOIN icu_room ir
            ON ia.room_id = ir.room_id

        ORDER BY
            (ia.discharge_time IS NULL) DESC,
            ia.admit_time DESC,
            ia.admit_id DESC

    `);

    return result.rows;
};


// Get ICU Admission Details
export const getIcuAdmissionDetails = async (admitId) => {

    const result = await pool.query(`

        WITH admission_details AS (

            SELECT

                ia.admit_id,

                -- Patient Information

                ia.patient_id,

                CASE
                    WHEN pu.user_id IS NOT NULL
                    THEN CONCAT(pu.fname, ' ', pu.lname)
                    ELSE NULL
                END AS patient_name,

                pu.phone AS patient_phone,
                p.emergency_phone,


                -- Supervising Doctor

                ia.doctor_id,

                CASE
                    WHEN du.user_id IS NOT NULL
                    THEN CONCAT(du.fname, ' ', du.lname)
                    ELSE NULL
                END AS doctor_name,

                d.department_id,
                dep.name AS department_name,


                -- ICU Room

                ia.room_id,
                ir.room_num,
                ir.floor,


                -- Admission Information

                TO_CHAR(
                    ia.admit_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS admit_time,

                TO_CHAR(
                    ia.discharge_time,
                    'YYYY-MM-DD"T"HH24:MI:SS.US'
                ) AS discharge_time,

                ia.severity_level,

                ia.discharge_time IS NULL AS is_active,


                -- Billable Days

                GREATEST(

                    1,

                    CEIL(

                        EXTRACT(EPOCH FROM (

                            COALESCE(
                                ia.discharge_time,
                                LOCALTIMESTAMP
                            ) - ia.admit_time

                        )) / 86400

                    )

                )::INT AS billable_days,


                -- Current Insurance Information

                CASE

                    WHEN i.insurance_id IS NOT NULL

                    THEN JSON_BUILD_OBJECT(

                        'insurance_id', i.insurance_id,
                        'company_name', i.company_name,
                        'coverage_percent', i.coverage_percent

                    )

                    ELSE NULL

                END AS current_insurance,


                -- Current Daily Price

                CASE

                    WHEN ia.discharge_time IS NULL
                    THEN ir.price_per_day

                    ELSE NULL

                END AS current_price_per_day


            FROM icu_admission ia


            LEFT JOIN patient p
                ON ia.patient_id = p.patient_id

            LEFT JOIN users pu
                ON p.patient_id = pu.user_id


            LEFT JOIN doctor d
                ON ia.doctor_id = d.doctor_id

            LEFT JOIN users du
                ON d.doctor_id = du.user_id

            LEFT JOIN department dep
                ON d.department_id = dep.department_id


            LEFT JOIN icu_room ir
                ON ia.room_id = ir.room_id


            LEFT JOIN patient_insurance pi
                ON p.patient_id = pi.patient_id

            LEFT JOIN insurance i
                ON pi.insurance_id = i.insurance_id


            WHERE ia.admit_id = $1

        ),


        -- Payment History

        payment_totals AS (

            SELECT

                COUNT(*) AS payment_count,

                COALESCE(
                    SUM(price),
                    0
                ) AS total_paid

            FROM payment

            WHERE patient_id = (

                SELECT patient_id

                FROM admission_details

                WHERE is_active = TRUE

            )

        ),


        -- Previously Used Loyalty Rewards

        loyalty_rewards AS (

            SELECT

                COUNT(*) AS used_rewards

            FROM discount

            WHERE type = 'LOYALTY'

              AND patient_id = (

                  SELECT patient_id

                  FROM admission_details

                  WHERE is_active = TRUE

              )

        ),


        -- Determine Eligible Reward

        eligible_reward AS (

            SELECT

                ad.admit_id,

                CASE

                    WHEN pt.payment_count = 0

                    THEN 'FIRST_PAYMENT'::discount_type


                    WHEN FLOOR(
                        pt.total_paid / 10000
                    ) > lr.used_rewards

                    THEN 'LOYALTY'::discount_type


                    ELSE NULL

                END AS eligible_discount,


                COALESCE(

                    (
                        ad.current_insurance
                        ->> 'coverage_percent'
                    )::NUMERIC,

                    0

                ) AS insurance_percent


            FROM admission_details ad

            CROSS JOIN payment_totals pt

            CROSS JOIN loyalty_rewards lr


            WHERE ad.is_active = TRUE
              AND ad.patient_id IS NOT NULL

        ),


        -- Get Discount Percentages

        reward_details AS (

            SELECT

                er.admit_id,

                er.eligible_discount,

                er.insurance_percent,

                CASE

                    WHEN er.eligible_discount IS NULL

                    THEN 0::NUMERIC

                    ELSE ds.percent

                END AS reward_discount_percent


            FROM eligible_reward er


            LEFT JOIN discount_settings ds

                ON er.eligible_discount = ds.type

        ),


        -- Combine Insurance and Reward Discounts

        combined_discounts AS (

            SELECT

                rd.*,

                100 * (

                    1 -

                    (

                        (1 - reward_discount_percent / 100)

                        *

                        (1 - insurance_percent / 100)

                    )

                ) AS discount_percent


            FROM reward_details rd

        ),


        -- Calculate Original and Final Price

        price_details AS (

            SELECT

                ad.*,

                ROUND(

                    ad.billable_days *
                    ad.current_price_per_day,

                    2

                ) AS estimated_cost,


                CASE

                    WHEN cd.reward_discount_percent > 0

                    THEN cd.eligible_discount

                    ELSE NULL

                END AS discount_type,


                cd.reward_discount_percent,

                cd.insurance_percent,

                cd.discount_percent,


                ROUND(

                    ad.billable_days *
                    ad.current_price_per_day *

                    (
                        1 - cd.discount_percent / 100
                    ),

                    2

                ) AS final_price


            FROM admission_details ad


            LEFT JOIN combined_discounts cd
                ON ad.admit_id = cd.admit_id

        )


        -- Final Response

        SELECT

            pd.*,

            pd.estimated_cost -
            pd.final_price AS discount_amount

        FROM price_details pd

    `, [admitId]);


    return result.rows[0] ?? null;

};