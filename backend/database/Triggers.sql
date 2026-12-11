BEGIN;

DROP TRIGGER IF EXISTS trg_booking_insert ON session_booking;
DROP TRIGGER IF EXISTS trg_booking_delete ON session_booking;
DROP TRIGGER IF EXISTS trg_admission_insert ON icu_admission;
DROP TRIGGER IF EXISTS trg_admission_update ON icu_admission;
DROP TRIGGER IF EXISTS trg_admission_delete ON icu_admission;
DROP TRIGGER IF EXISTS trg_icu_validation ON icu_admission;
DROP TRIGGER IF EXISTS trg_icu_admission_insert ON icu_admission;
DROP TRIGGER IF EXISTS trg_icu_discharge ON icu_admission;
DROP TRIGGER IF EXISTS trg_icu_payment ON icu_admission;
DROP TRIGGER IF EXISTS trg_blood_insert ON blood_requirement;
DROP TRIGGER IF EXISTS trg_blood_delete ON blood_requirement;
DROP TRIGGER IF EXISTS trg_blood_requirement_insert ON blood_requirement;
DROP TRIGGER IF EXISTS trg_medicine_order_insert ON medicine_orders;
DROP TRIGGER IF EXISTS trg_payment_discount ON payment;


-- =====================================================
-- SESSION BOOKING INSERT
-- =====================================================

CREATE OR REPLACE FUNCTION fn_booking_insert() RETURNS TRIGGER AS $$
BEGIN
    UPDATE dr_session
    SET is_booked = TRUE
    WHERE doctor_id = NEW.doctor_id AND start_time = NEW.start_time
      AND is_booked = FALSE AND start_time > LOCALTIMESTAMP;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Session is not available';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_booking_insert
AFTER INSERT ON session_booking
FOR EACH ROW EXECUTE FUNCTION fn_booking_insert();


-- =====================================================
-- SESSION BOOKING DELETE
-- =====================================================

CREATE OR REPLACE FUNCTION fn_booking_delete() RETURNS TRIGGER AS $$
BEGIN
    UPDATE dr_session
    SET is_booked = FALSE
    WHERE doctor_id = OLD.doctor_id AND start_time = OLD.start_time
      AND end_time > LOCALTIMESTAMP;

    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_booking_delete
AFTER DELETE ON session_booking
FOR EACH ROW EXECUTE FUNCTION fn_booking_delete();


-- =====================================================
-- ICU ADMISSION VALIDATION
-- =====================================================

CREATE OR REPLACE FUNCTION fn_icu_validation() RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        IF OLD.discharge_time IS NULL THEN
            RAISE EXCEPTION 'Cannot delete an active ICU admission';
        END IF;
        RETURN OLD;
    END IF;

    IF TG_OP = 'INSERT' THEN
        IF NEW.discharge_time IS NOT NULL THEN
            RAISE EXCEPTION 'New admission must be active';
        END IF;
    ELSE
        IF NEW.admit_time IS DISTINCT FROM OLD.admit_time THEN
            RAISE EXCEPTION 'Admission time cannot be changed';
        END IF;

        IF OLD.discharge_time IS NOT NULL THEN
            IF NEW.discharge_time IS DISTINCT FROM OLD.discharge_time THEN
                RAISE EXCEPTION 'Discharge time cannot be changed';
            END IF;
            RETURN NEW;
        END IF;

        IF NEW.room_id IS DISTINCT FROM OLD.room_id
            OR NEW.patient_id IS DISTINCT FROM OLD.patient_id THEN

            RAISE EXCEPTION 'Cannot change room or patient of an active admission';
        END IF;
    END IF;

    IF NEW.patient_id IS NULL
        OR NEW.room_id IS NULL
        OR NEW.doctor_id IS NULL THEN

        RAISE EXCEPTION 'Admission requires a patient, room and doctor';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_icu_validation
BEFORE INSERT OR UPDATE OR DELETE ON icu_admission
FOR EACH ROW EXECUTE FUNCTION fn_icu_validation();


-- =====================================================
-- ICU ADMISSION INSERT
-- =====================================================

CREATE OR REPLACE FUNCTION fn_admission_insert() RETURNS TRIGGER AS $$
BEGIN
    UPDATE icu_room
    SET busy_beds = busy_beds + 1
    WHERE room_id = NEW.room_id AND busy_beds < capacity;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'No available beds in this ICU room';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_admission_insert
AFTER INSERT ON icu_admission
FOR EACH ROW EXECUTE FUNCTION fn_admission_insert();


-- =====================================================
-- ICU ADMISSION DISCHARGE
-- =====================================================

CREATE OR REPLACE FUNCTION fn_admission_update() RETURNS TRIGGER AS $$
BEGIN
    UPDATE icu_room
    SET busy_beds = busy_beds - 1
    WHERE room_id = NEW.room_id AND busy_beds > 0;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Invalid ICU bed occupancy';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_admission_update
AFTER UPDATE OF discharge_time ON icu_admission
FOR EACH ROW
WHEN (OLD.discharge_time IS NULL AND NEW.discharge_time IS NOT NULL)
EXECUTE FUNCTION fn_admission_update();


-- =====================================================
-- ICU PAYMENT
-- =====================================================

CREATE OR REPLACE FUNCTION record_icu_payment() RETURNS TRIGGER AS $$
DECLARE
    daily_price NUMERIC(10,2);
    total_days INT;
BEGIN
    SELECT price_per_day INTO STRICT daily_price
    FROM icu_room
    WHERE room_id = NEW.room_id;

    total_days := GREATEST(
        1,
        CEIL(
            EXTRACT(
                EPOCH FROM (NEW.discharge_time - NEW.admit_time)
            ) / 86400
        )
    );

    INSERT INTO payment (
        date,
        price,
        type,
        patient_id
    )
    VALUES (
        NEW.discharge_time::DATE,
        total_days * daily_price,
        'ICU_ADMISSION',
        NEW.patient_id
    );

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_icu_payment
AFTER UPDATE OF discharge_time ON icu_admission
FOR EACH ROW
WHEN (OLD.discharge_time IS NULL AND NEW.discharge_time IS NOT NULL)
EXECUTE FUNCTION record_icu_payment();


-- =====================================================
-- BLOOD REQUIREMENT INSERT
-- =====================================================

CREATE OR REPLACE FUNCTION fn_blood_insert() RETURNS TRIGGER AS $$
BEGIN
    UPDATE blood_bank
    SET is_used = TRUE
    WHERE bag_id = NEW.bag_id AND is_used = FALSE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Blood bag is not available';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_blood_insert
AFTER INSERT ON blood_requirement
FOR EACH ROW EXECUTE FUNCTION fn_blood_insert();


-- =====================================================
-- MEDICINE ORDER VALIDATION
-- =====================================================

CREATE OR REPLACE FUNCTION fn_medicine_order_insert() RETURNS TRIGGER AS $$
BEGIN
    PERFORM 1
    FROM medicines
    WHERE medicine_id = NEW.medicine_id AND is_available = TRUE
    FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Medicine is not available';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_medicine_order_insert
BEFORE INSERT ON medicine_orders
FOR EACH ROW EXECUTE FUNCTION fn_medicine_order_insert();


-- =====================================================
-- PAYMENT DISCOUNTS
-- FIRST PAYMENT / LOYALTY + INSURANCE
-- =====================================================

CREATE OR REPLACE FUNCTION fn_payment_discount() RETURNS TRIGGER AS $$
DECLARE

    total_paid NUMERIC;
    payment_count BIGINT;
    used_rewards BIGINT;

    discount_percent NUMERIC(5,2) := 0;
    insurance_percent NUMERIC(5,2) := 0;

    total_discount_percent NUMERIC := 0;

    selected_discount discount_type;

BEGIN

    -- Validate original payment price

    IF NEW.price IS NULL OR NEW.price < 0 THEN
        RAISE EXCEPTION 'Invalid payment price';
    END IF;


    -- Lock patient to prevent concurrent reward usage

    PERFORM 1
    FROM patient
    WHERE patient_id = NEW.patient_id
    FOR NO KEY UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Patient not found';
    END IF;


    -- Get previous payments

    SELECT
        COALESCE(SUM(price), 0),
        COUNT(*)
    INTO
        total_paid,
        payment_count
    FROM payment
    WHERE patient_id = NEW.patient_id;


    -- Get previously used loyalty rewards

    SELECT COUNT(*)
    INTO used_rewards
    FROM discount
    WHERE patient_id = NEW.patient_id
      AND type = 'LOYALTY';


    -- Determine reward discount

    IF payment_count = 0 THEN

        selected_discount := 'FIRST_PAYMENT';

    ELSIF FLOOR(total_paid / 10000) > used_rewards THEN

        selected_discount := 'LOYALTY';

    END IF;


    -- Get reward discount percentage

    IF selected_discount IS NOT NULL THEN

        SELECT percent
        INTO STRICT discount_percent
        FROM discount_settings
        WHERE type = selected_discount;

    END IF;


    -- Get patient's current insurance coverage

    SELECT COALESCE((

        SELECT i.coverage_percent

        FROM patient_insurance pi

        JOIN insurance i
            ON pi.insurance_id = i.insurance_id

        WHERE pi.patient_id = NEW.patient_id

    ), 0)

    INTO insurance_percent;


    -- Calculate combined successive discounts

    total_discount_percent := 100 * (

        1 -

        (
            (1 - discount_percent / 100)
            *
            (1 - insurance_percent / 100)
        )

    );


    -- Calculate final payment price

    NEW.price := ROUND(

        NEW.price * (1 - total_discount_percent / 100),

        2

    );


    -- Record first-payment or loyalty reward

    IF selected_discount IS NOT NULL
        AND discount_percent > 0 THEN

        INSERT INTO discount (
            type,
            date,
            patient_id
        )
        VALUES (
            selected_discount,
            NEW.date,
            NEW.patient_id
        );

    END IF;


    RETURN NEW;

END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_payment_discount
BEFORE INSERT ON payment
FOR EACH ROW EXECUTE FUNCTION fn_payment_discount();


COMMIT;