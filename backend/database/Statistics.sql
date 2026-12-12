CREATE OR REPLACE PROCEDURE sp_admin_users_summary(
    INOUT report JSONB
)
LANGUAGE plpgsql
AS $$
DECLARE

    users_summary JSONB;
    salaries_summary JSONB;

BEGIN

    -- User Statistics

    SELECT JSONB_BUILD_OBJECT(

        'total_users',
        COUNT(*),

        'total_patients',
        COUNT(*) FILTER (WHERE role = 'patient'),

        'total_doctors',
        COUNT(*) FILTER (WHERE role = 'doctor'),

        'total_nurses',
        COUNT(*) FILTER (WHERE role = 'nurse'),

        'total_admins',
        COUNT(*) FILTER (WHERE role = 'admin')

    )
    INTO users_summary
    FROM users;


    -- Staff Financial Statistics

    WITH staff AS (

        SELECT
            'doctors' AS staff_type,
            salary,
            incentives,
            deductions

        FROM doctor

        UNION ALL

        SELECT
            'nurses' AS staff_type,
            salary,
            incentives,
            deductions

        FROM nurse

    ),

    staff_groups AS (

        SELECT staff_type
        FROM (
            VALUES
                ('doctors'),
                ('nurses'),
                ('combined')
        ) AS g(staff_type)

    ),

    financial_statistics AS (

        SELECT

            g.staff_type,

            COUNT(s.staff_type) AS staff_count,

            COALESCE(
                SUM(s.salary), 0
            ) AS total_salaries,

            COALESCE(
                SUM(s.incentives), 0
            ) AS total_incentives,

            COALESCE(
                SUM(s.deductions), 0
            ) AS total_deductions,

            COALESCE(
                SUM(
                    s.salary
                    + s.incentives
                    - s.deductions
                ), 0
            ) AS total_net_salaries,

            ROUND(
                AVG(s.salary), 2
            ) AS average_salary,

            ROUND(
                AVG(
                    s.salary
                    + s.incentives
                    - s.deductions
                ), 2
            ) AS average_net_salary,

            MIN(s.salary) AS minimum_salary,

            MAX(s.salary) AS maximum_salary

        FROM staff_groups g

        LEFT JOIN staff s

            ON g.staff_type = s.staff_type

            OR g.staff_type = 'combined'

        GROUP BY g.staff_type

    )

    SELECT JSONB_OBJECT_AGG(

        staff_type,

        TO_JSONB(f) - 'staff_type'

    )
    INTO salaries_summary

    FROM financial_statistics f;


    -- Final Report

    report := JSONB_BUILD_OBJECT(

        'users', users_summary,

        'salaries', salaries_summary

    );

END;
$$;



//-------------------------------------------------


CREATE OR REPLACE PROCEDURE sp_admin_payments_summary(
    INOUT report JSONB
)
LANGUAGE plpgsql
AS $$
DECLARE

    summary JSONB;
    breakdown JSONB;

BEGIN

    -- Managerial Statistics

    SELECT JSONB_BUILD_OBJECT(

        'total_payments',
        COUNT(*),

        'total_revenue',
        COALESCE(SUM(price), 0),

        'average_payment',
        ROUND(AVG(price), 2),

        'minimum_payment',
        MIN(price),

        'maximum_payment',
        MAX(price)

    )
    INTO summary

    FROM payment;


    -- Detailed Report

    SELECT COALESCE(

        JSONB_AGG(
            TO_JSONB(r)
            ORDER BY r.total_revenue DESC, r.type ASC
        ),

        '[]'::JSONB

    )
    INTO breakdown

    FROM (

        SELECT

            t.type,

            COUNT(p.payment_id) AS payments_count,

            COALESCE(SUM(p.price), 0) AS total_revenue,

            ROUND(AVG(p.price), 2) AS average_payment,

            MIN(p.price) AS minimum_payment,

            MAX(p.price) AS maximum_payment

        FROM UNNEST(
            ENUM_RANGE(NULL::payment_type)
        ) AS t(type)

        LEFT JOIN payment p
            ON t.type = p.type

        GROUP BY t.type

    ) r;


    -- Final Report

    report := JSONB_BUILD_OBJECT(

        'summary', summary,

        'revenue_by_type', breakdown

    );

END;
$$;


//-------------------------------------------------


CREATE OR REPLACE PROCEDURE sp_admin_icu_summary(
    INOUT report JSONB
)
LANGUAGE plpgsql
AS $$
BEGIN

    SELECT JSONB_BUILD_OBJECT(

        'total_icu_rooms',
        COUNT(*),

        'total_icu_beds',
        COALESCE(SUM(capacity), 0),

        'occupied_icu_beds',
        COALESCE(SUM(busy_beds), 0),

        'available_icu_beds',
        COALESCE(SUM(capacity - busy_beds), 0),

        'occupancy_percent',

        ROUND(

            100.0 * SUM(busy_beds)
            / NULLIF(SUM(capacity), 0),

            2

        ),

        'fully_occupied_rooms',

        COUNT(*) FILTER (
            WHERE busy_beds = capacity
        )

    )
    INTO report

    FROM icu_room;

END;
$$;


//-------------------------------------------------



CREATE OR REPLACE PROCEDURE sp_admin_departments_report(
    INOUT report JSONB
)
LANGUAGE plpgsql
AS $$
BEGIN

    SELECT COALESCE(

        JSONB_AGG(
            TO_JSONB(r)
            ORDER BY
                r.booked_sessions DESC,
                r.department_name ASC
        ),

        '[]'::JSONB

    )
    INTO report

    FROM (

        SELECT

            dep.department_id,

            dep.name AS department_name,


            -- Number of Doctors

            COUNT(
                DISTINCT d.doctor_id
            ) AS doctors_count,


            -- Total Sessions

            COUNT(
                s.doctor_id
            ) AS total_sessions,


            -- Booked Sessions

            COUNT(
                sb.doctor_id
            ) AS booked_sessions,


            -- Unbooked Sessions

            COUNT(s.doctor_id) -
            COUNT(sb.doctor_id)
                AS unbooked_sessions,


            -- Paid Bookings

            COUNT(*) FILTER (
                WHERE sb.is_paid = TRUE
            ) AS paid_bookings,


            -- Unpaid Bookings

            COUNT(*) FILTER (
                WHERE sb.is_paid = FALSE
            ) AS unpaid_bookings,


            -- Booking Percentage

            ROUND(

                100.0 * COUNT(sb.doctor_id)
                / NULLIF(COUNT(s.doctor_id), 0),

                2

            ) AS booking_rate,


            -- Patient Feedback

            ROUND(
                AVG(sb.rate),
                2
            ) AS average_rating,


            COUNT(sb.rate) AS ratings_count


        FROM department dep


        LEFT JOIN doctor d
            ON dep.department_id = d.department_id


        LEFT JOIN dr_session s
            ON d.doctor_id = s.doctor_id


        LEFT JOIN session_booking sb

            ON s.doctor_id = sb.doctor_id

            AND s.start_time = sb.start_time


        GROUP BY

            dep.department_id,
            dep.name

    ) r;

END;
$$;


//-------------------------------------------------




CREATE OR REPLACE PROCEDURE sp_admin_icu_rooms_report(
    INOUT report JSONB
)
LANGUAGE plpgsql
AS $$
BEGIN

    WITH nurse_statistics AS (

        SELECT

            room_id,

            COUNT(*) AS nurses_count

        FROM nurse

        WHERE room_id IS NOT NULL

        GROUP BY room_id

    ),


    admission_statistics AS (

        SELECT

            ia.room_id,


            COUNT(*) AS total_admissions,


            COUNT(*) FILTER (

                WHERE ia.discharge_time IS NULL

            ) AS active_admissions,


            COUNT(*) FILTER (

                WHERE ia.discharge_time IS NOT NULL

            ) AS discharged_admissions,


            COUNT(DISTINCT d.doctor_id) FILTER (

                WHERE ia.discharge_time IS NULL

            ) AS active_supervising_doctors,


            COUNT(*) FILTER (

                WHERE ia.discharge_time IS NULL

                AND pi.insurance_id IS NOT NULL

            ) AS insured_active_admissions,


            ROUND(

                AVG(

                    EXTRACT(EPOCH FROM (

                        ia.discharge_time - ia.admit_time

                    )) / 86400

                ),

                2

            ) AS average_completed_stay_days


        FROM icu_admission ia


        LEFT JOIN doctor d
            ON ia.doctor_id = d.doctor_id


        LEFT JOIN patient_insurance pi
            ON ia.patient_id = pi.patient_id


        WHERE ia.room_id IS NOT NULL


        GROUP BY ia.room_id

    ),


    room_statistics AS (

        SELECT

            r.room_id,

            r.room_num,

            r.floor,

            r.capacity,

            r.busy_beds,

            r.capacity - r.busy_beds AS available_beds,

            r.price_per_day,


            COALESCE(
                ns.nurses_count,
                0
            ) AS nurses_count,


            COALESCE(
                ads.total_admissions,
                0
            ) AS total_admissions,


            COALESCE(
                ads.active_admissions,
                0
            ) AS active_admissions,


            COALESCE(
                ads.discharged_admissions,
                0
            ) AS discharged_admissions,


            COALESCE(
                ads.active_supervising_doctors,
                0
            ) AS active_supervising_doctors,


            COALESCE(
                ads.insured_active_admissions,
                0
            ) AS insured_active_admissions,


            ads.average_completed_stay_days,


            ROUND(

                100.0 * r.busy_beds
                / NULLIF(r.capacity, 0),

                2

            ) AS occupancy_percent


        FROM icu_room r


        LEFT JOIN nurse_statistics ns
            ON r.room_id = ns.room_id


        LEFT JOIN admission_statistics ads
            ON r.room_id = ads.room_id

    )


    SELECT COALESCE(

        JSONB_AGG(

            TO_JSONB(rs)

            ORDER BY

                rs.occupancy_percent DESC,

                rs.floor ASC,

                rs.room_num ASC

        ),

        '[]'::JSONB

    )
    INTO report

    FROM room_statistics rs;

END;
$$;