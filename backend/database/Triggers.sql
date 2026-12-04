DROP TRIGGER IF EXISTS trg_booking_insert   ON session_booking;
DROP TRIGGER IF EXISTS trg_booking_delete   ON session_booking;
DROP TRIGGER IF EXISTS trg_admission_insert ON icu_admission;
DROP TRIGGER IF EXISTS trg_admission_update ON icu_admission;
DROP TRIGGER IF EXISTS trg_admission_delete ON icu_admission;
DROP TRIGGER IF EXISTS trg_blood_insert     ON blood_requirement;
DROP TRIGGER IF EXISTS trg_blood_delete     ON blood_requirement;

--when a new session is booked set isbooked = true
CREATE OR REPLACE FUNCTION fn_booking_insert() RETURNS TRIGGER AS $$
BEGIN
    UPDATE dr_session
    SET is_booked = TRUE
    WHERE doctor_id = NEW.doctor_id
      AND start_time = NEW.start_time;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_booking_insert
AFTER INSERT ON session_booking
FOR EACH ROW EXECUTE FUNCTION fn_booking_insert();

--when session_booking is cancel set the is_booked to false 
CREATE OR REPLACE FUNCTION fn_booking_delete() RETURNS TRIGGER AS $$
BEGIN
    UPDATE dr_session
    SET is_booked = FALSE
    WHERE doctor_id = OLD.doctor_id
      AND start_time = OLD.start_time;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_booking_delete
AFTER DELETE ON session_booking
FOR EACH ROW EXECUTE FUNCTION fn_booking_delete();

--when a new ICU addmition insert , increment busy_beds
CREATE OR REPLACE FUNCTION fn_admission_insert() RETURNS TRIGGER AS $$
BEGIN
    IF NEW.discharge_time IS NULL THEN
        UPDATE icu_room
        SET busy_beds = busy_beds + 1
        WHERE room_id = NEW.room_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_admission_insert
AFTER INSERT ON icu_admission
FOR EACH ROW EXECUTE FUNCTION fn_admission_insert();


-- when patient leave the ICU_room , decrement busy_beds
CREATE OR REPLACE FUNCTION fn_admission_update() RETURNS TRIGGER AS $$
BEGIN
    IF OLD.discharge_time IS NULL AND NEW.discharge_time IS NOT NULL THEN
        UPDATE icu_room
        SET busy_beds = busy_beds - 1
        WHERE room_id = NEW.room_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_admission_update
AFTER UPDATE OF discharge_time ON icu_admission
FOR EACH ROW EXECUTE FUNCTION fn_admission_update();

-- After deletion of ICU admission  , decrement busy_beds
CREATE OR REPLACE FUNCTION fn_admission_delete() RETURNS TRIGGER AS $$
BEGIN
    IF OLD.discharge_time IS NULL THEN
        UPDATE icu_room
        SET busy_beds = busy_beds - 1
        WHERE room_id = OLD.room_id;
    END IF;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_admission_delete
AFTER DELETE ON icu_admission
FOR EACH ROW EXECUTE FUNCTION fn_admission_delete();

--when an ICU admission requires blood bag , set is_used = true 
CREATE OR REPLACE FUNCTION fn_blood_insert() RETURNS TRIGGER AS $$
BEGIN
    UPDATE blood_bank
    SET is_used = TRUE
    WHERE bag_id = NEW.bag_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_blood_insert
AFTER INSERT ON blood_requirement
FOR EACH ROW EXECUTE FUNCTION fn_blood_insert();

--after deletion of blood_requirement , set is_used = flase
CREATE OR REPLACE FUNCTION fn_blood_delete() RETURNS TRIGGER AS $$
BEGIN
    UPDATE blood_bank
    SET is_used = FALSE
    WHERE bag_id = OLD.bag_id;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_blood_delete
AFTER DELETE ON blood_requirement
FOR EACH ROW EXECUTE FUNCTION fn_blood_delete();

CREATE OR REPLACE FUNCTION record_icu_payment()
RETURNS TRIGGER AS $$
DECLARE
    daily_price NUMERIC(10,2);
    total_days INT;
BEGIN
    SELECT price_per_day
    INTO daily_price
    FROM icu_room
    WHERE room_id = NEW.room_id;

    total_days := GREATEST(
        1,
        CEIL(EXTRACT(EPOCH FROM
            (NEW.discharge_time - NEW.admit_time)
        ) / 86400)
    );

    INSERT INTO payment (date, price, type, patient_id)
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
WHEN (
    OLD.discharge_time IS NULL
    AND NEW.discharge_time IS NOT NULL
)
EXECUTE FUNCTION record_icu_payment();