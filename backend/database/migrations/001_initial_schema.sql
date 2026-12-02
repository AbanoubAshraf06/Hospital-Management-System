

BEGIN;
-- USER (superclass)
CREATE TABLE users (
    user_id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username        VARCHAR(50)  NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,            -- store a bcrypt/argon2 hash, never plain text
    fname           VARCHAR(50)  NOT NULL,
    lname           VARCHAR(50)  NOT NULL,
    personal_phone  VARCHAR(20),
    gender          VARCHAR(6)   CHECK (gender IN ('Male', 'Female')),
    birth_date      DATE         CHECK (birth_date <= CURRENT_DATE),
    role            VARCHAR(10)  NOT NULL
                    CHECK (role IN ('Patient', 'Doctor', 'Nurse', 'Admin')),
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- PATIENT (subclass of User)
CREATE TABLE patients (
    patient_id       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id          INTEGER NOT NULL UNIQUE,
    blood_type       VARCHAR(3)  CHECK (blood_type IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
    emergency_phone  VARCHAR(20),
    street           VARCHAR(100),
    city             VARCHAR(50),
    governorate      VARCHAR(50),
    rewards_used     NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (rewards_used >= 0),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- DOCTOR (subclass of User)
CREATE TABLE doctors (
    doctor_id      INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id        INTEGER NOT NULL UNIQUE,
    qualification  VARCHAR(150),
    hire_date      DATE NOT NULL DEFAULT CURRENT_DATE,
    salary         NUMERIC(12,2) NOT NULL CHECK (salary >= 0),
    incentives     NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (incentives >= 0),
    deductions     NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (deductions >= 0),
    net_salary     NUMERIC(12,2) GENERATED ALWAYS AS (salary + incentives - deductions) STORED,
    street         VARCHAR(100),
    city           VARCHAR(50),
    governorate    VARCHAR(50),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- NURSE (subclass of User)
CREATE TABLE nurses (
    nurse_id     INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id      INTEGER NOT NULL UNIQUE,
    hire_date    DATE NOT NULL DEFAULT CURRENT_DATE,
    salary       NUMERIC(12,2) NOT NULL CHECK (salary >= 0),
    incentives   NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (incentives >= 0),
    deductions   NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (deductions >= 0),
    net_salary   NUMERIC(12,2) GENERATED ALWAYS AS (salary + incentives - deductions) STORED,
    street       VARCHAR(100),
    city         VARCHAR(50),
    governorate  VARCHAR(50),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- DEPARTMENT
CREATE TABLE departments (
    department_id             INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name                      VARCHAR(100)  NOT NULL UNIQUE,
    department_session_price  NUMERIC(10,2) NOT NULL CHECK (department_session_price >= 0)
);

-- CLINIC
CREATE TABLE clinics (
    clinic_id  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    floor      SMALLINT    NOT NULL,                  -- Location.Floor
    room_num   VARCHAR(10) NOT NULL,                  -- Location.Room_num
    UNIQUE (floor, room_num)
);


CREATE TABLE insurance (
    insurance_id      INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    company_name      VARCHAR(100) NOT NULL,
    company_email     VARCHAR(100),
    coverage_percent  NUMERIC(5,2) NOT NULL CHECK (coverage_percent BETWEEN 0 AND 100)
);

CREATE TABLE medicines (
    medicine_id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name          VARCHAR(100)  NOT NULL UNIQUE,
    category      VARCHAR(50),
    side_effects  TEXT,
    price         NUMERIC(10,2) NOT NULL CHECK (price >= 0)
);

CREATE TABLE health_packages (
    package_id  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    price       NUMERIC(10,2) NOT NULL CHECK (price >= 0)
);

CREATE TABLE prescriptions (
    prescription_id  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    diagnosis        TEXT,
    doctor_notes     TEXT
);

CREATE TABLE icu_rooms (
    room_id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    floor           SMALLINT    NOT NULL,
    room_num        VARCHAR(10) NOT NULL,
    capacity        SMALLINT    NOT NULL CHECK (capacity > 0),
    available_beds  SMALLINT    NOT NULL CHECK (available_beds >= 0),
    price_per_day   NUMERIC(10,2) NOT NULL CHECK (price_per_day >= 0),
    UNIQUE (floor, room_num),
    CHECK (available_beds <= capacity)
);

CREATE TABLE icu_admissions (
    admit_id        INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    admit_date      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    discharge_date  TIMESTAMP,
    severity_level  SMALLINT NOT NULL CHECK (severity_level BETWEEN 1 AND 5),
    CHECK (discharge_date IS NULL OR discharge_date >= admit_date)
);

CREATE TABLE blood_bank (
    bag_id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    blood_type        VARCHAR(3) NOT NULL CHECK (blood_type IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
    donation_date     DATE NOT NULL DEFAULT CURRENT_DATE,
    expire_date       DATE GENERATED ALWAYS AS (donation_date + 42) STORED,  -- assumed 42-day shelf life
    hemoglobin_level  NUMERIC(4,1) CHECK (hemoglobin_level > 0),
    is_available      BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE discounts (
    discount_id  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    percent      NUMERIC(5,2) NOT NULL CHECK (percent > 0 AND percent <= 100),
    start_date   DATE NOT NULL,
    end_date     DATE NOT NULL,
    CHECK (end_date >= start_date)
);

CREATE TABLE payments (
    payment_id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    amount        NUMERIC(10,2) NOT NULL CHECK (amount > 0),
    payment_date  DATE NOT NULL DEFAULT CURRENT_DATE
);

-- =====================================================================
-- 3. WEAK ENTITIES
-- =====================================================================

-- Dr_Sessions: owned by Doctor (identifying relationship Has, Doctor 1 : N Dr_Sessions)
CREATE TABLE dr_sessions (
    doctor_id         INTEGER NOT NULL REFERENCES doctors(doctor_id) ON DELETE CASCADE,
    session_date      DATE    NOT NULL,
    start_time        TIME    NOT NULL,
    end_time          TIME    NOT NULL,
    is_booked         BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (doctor_id, session_date, start_time),
    CHECK (end_time > start_time)
);

-- Vital_Sign_log: owned by ICU_Admission (identifying relationship Has, ICU_Admission 1 : N)
CREATE TABLE vital_sign_logs (
    admit_id           INTEGER   NOT NULL REFERENCES icu_admissions(admit_id) ON DELETE CASCADE,
    reading_time       TIMESTAMP NOT NULL,
    heart_rate         SMALLINT  CHECK (heart_rate > 0),
    blood_pressure     VARCHAR(7) CHECK (blood_pressure ~ '^[0-9]{2,3}/[0-9]{2,3}$'),   -- e.g. 120/80
    oxygen_saturation  NUMERIC(4,1) CHECK (oxygen_saturation BETWEEN 0 AND 100),
    temperature        NUMERIC(4,1),
    PRIMARY KEY (admit_id, reading_time)
);

-- Medicine_Orders: owned by Patient and Medicines (identifying relationship),
-- partial key = order_date, attribute = quantity.
CREATE TABLE medicine_orders (
    patient_id   INTEGER NOT NULL REFERENCES patients(patient_id)    ON DELETE CASCADE,
    medicine_id  INTEGER NOT NULL REFERENCES medicines(medicine_id)  ON DELETE CASCADE,
    order_date   DATE    NOT NULL DEFAULT CURRENT_DATE,
    quantity     INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    PRIMARY KEY (patient_id, medicine_id, order_date)
);

-- Package_Order: owned by Patient and Health_Package (identifying relationship),
-- partial key = order_date.
CREATE TABLE package_orders (
    patient_id   INTEGER NOT NULL REFERENCES patients(patient_id)          ON DELETE CASCADE,
    package_id   INTEGER NOT NULL REFERENCES health_packages(package_id)   ON DELETE CASCADE,
    order_date   DATE    NOT NULL DEFAULT CURRENT_DATE,
    PRIMARY KEY (patient_id, package_id, order_date)
);

-- Patient.Medical_Record multi-valued attributes (dependent on patients)
CREATE TABLE patient_chronic_diseases (
    patient_id  INTEGER NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
    disease     VARCHAR(100) NOT NULL,
    PRIMARY KEY (patient_id, disease)
);

CREATE TABLE patient_allergies (
    patient_id  INTEGER NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
    allergy     VARCHAR(100) NOT NULL,
    PRIMARY KEY (patient_id, allergy)
);

CREATE TABLE patient_previous_surgeries (
    patient_id  INTEGER NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
    surgery     VARCHAR(150) NOT NULL,
    PRIMARY KEY (patient_id, surgery)
);

CREATE TABLE patient_current_medications (
    patient_id  INTEGER NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
    medication  VARCHAR(100) NOT NULL,
    PRIMARY KEY (patient_id, medication)
);

-- =====================================================================
-- 4. RELATIONSHIPS 1:1
-- =====================================================================

-- Works_In: Doctor 1 : 1 Clinic (nullable: admin assigns clinics later)
ALTER TABLE doctors
    ADD COLUMN clinic_id INTEGER,
    ADD CONSTRAINT uq_doctors_clinic UNIQUE (clinic_id),
    ADD CONSTRAINT fk_doctors_clinic
        FOREIGN KEY (clinic_id) REFERENCES clinics(clinic_id) ON DELETE SET NULL;

-- Manages: Doctor 1 : 1 Department
ALTER TABLE departments
    ADD COLUMN manager_id INTEGER,
    ADD CONSTRAINT uq_departments_manager UNIQUE (manager_id),
    ADD CONSTRAINT fk_departments_manager
        FOREIGN KEY (manager_id) REFERENCES doctors(doctor_id) ON DELETE SET NULL;

-- Has: Dr_Sessions 1 : 1 Prescription
ALTER TABLE prescriptions
    ADD COLUMN doctor_id    INTEGER NOT NULL,
    ADD COLUMN session_date DATE    NOT NULL,
    ADD COLUMN start_time   TIME    NOT NULL,
    ADD CONSTRAINT uq_prescriptions_session UNIQUE (doctor_id, session_date, start_time),
    ADD CONSTRAINT fk_prescriptions_session
        FOREIGN KEY (doctor_id, session_date, start_time)
        REFERENCES dr_sessions(doctor_id, session_date, start_time) ON DELETE CASCADE;

-- =====================================================================
-- 5. RELATIONSHIPS 1:N   (FK goes on the N side)
-- =====================================================================

-- Works_For: Department 1 : N Doctor
ALTER TABLE doctors
    ADD COLUMN department_id INTEGER NOT NULL,
    ADD CONSTRAINT fk_doctors_department
        FOREIGN KEY (department_id) REFERENCES departments(department_id);

-- Has: Insurance 1 : N Patient
-- patient_id is the PK, so a patient has at most one insurance; many patients can share one.
CREATE TABLE patient_insurance (
    patient_id    INTEGER PRIMARY KEY REFERENCES patients(patient_id)   ON DELETE CASCADE,
    insurance_id  INTEGER NOT NULL REFERENCES insurance(insurance_id)   ON DELETE CASCADE
);

-- Books: Patient 1 : N Dr_Sessions   (attribute: Feedback.Rate / Feedback.Comment)
-- The session key is the PK, so a session is booked by at most one patient.
-- The backend sets dr_sessions.is_booked = TRUE when a row is inserted here.
CREATE TABLE session_bookings (
    doctor_id         INTEGER NOT NULL,
    session_date      DATE    NOT NULL,
    start_time        TIME    NOT NULL,
    patient_id        INTEGER NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
    feedback_rate     SMALLINT CHECK (feedback_rate BETWEEN 1 AND 5),
    feedback_comment  TEXT,
    PRIMARY KEY (doctor_id, session_date, start_time),
    FOREIGN KEY (doctor_id, session_date, start_time)
        REFERENCES dr_sessions(doctor_id, session_date, start_time) ON DELETE CASCADE
);

-- Admitted in: Patient 1 : N ICU_Admission
-- Supervises:  Doctor 1 : N ICU_Admission
-- Assigned To: ICU_Room 1 : N ICU_Admission
ALTER TABLE icu_admissions
    ADD COLUMN patient_id INTEGER NOT NULL,
    ADD COLUMN doctor_id  INTEGER NOT NULL,
    ADD COLUMN room_id    INTEGER NOT NULL,
    ADD CONSTRAINT fk_admissions_patient FOREIGN KEY (patient_id) REFERENCES patients(patient_id),
    ADD CONSTRAINT fk_admissions_doctor  FOREIGN KEY (doctor_id)  REFERENCES doctors(doctor_id),
    ADD CONSTRAINT fk_admissions_room    FOREIGN KEY (room_id)    REFERENCES icu_rooms(room_id);

-- Records: Nurse 1 : N Vital_Sign_log
ALTER TABLE vital_sign_logs
    ADD COLUMN nurse_id INTEGER NOT NULL,
    ADD CONSTRAINT fk_vitals_nurse FOREIGN KEY (nurse_id) REFERENCES nurses(nurse_id);

-- Requires: ICU_Admission 1 : N Blood_Bank
-- bag_id is the PK, so a bag is assigned to at most one admission.
CREATE TABLE icu_blood_requirements (
    bag_id        INTEGER PRIMARY KEY REFERENCES blood_bank(bag_id)            ON DELETE CASCADE,
    admission_id  INTEGER NOT NULL REFERENCES icu_admissions(admit_id)         ON DELETE CASCADE
);

-- Rewarded: Patient 1 : N Discount
ALTER TABLE discounts
    ADD COLUMN patient_id INTEGER NOT NULL,
    ADD CONSTRAINT fk_discounts_patient
        FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE CASCADE;

-- Makes: Patient 1 : N Payment
ALTER TABLE payments
    ADD COLUMN patient_id INTEGER NOT NULL,
    ADD CONSTRAINT fk_payments_patient
        FOREIGN KEY (patient_id) REFERENCES patients(patient_id);

-- =====================================================================
-- 6. RELATIONSHIPS N:M   (junction tables)
-- =====================================================================

-- Includes: Prescription M : N Medicines
CREATE TABLE prescription_medicines (
    prescription_id  INTEGER NOT NULL REFERENCES prescriptions(prescription_id) ON DELETE CASCADE,
    medicine_id      INTEGER NOT NULL REFERENCES medicines(medicine_id),
    PRIMARY KEY (prescription_id, medicine_id)
);

-- Assigned To: ICU_Room M : N Nurse
CREATE TABLE icu_room_nurses (
    room_id   INTEGER NOT NULL REFERENCES icu_rooms(room_id) ON DELETE CASCADE,
    nurse_id  INTEGER NOT NULL REFERENCES nurses(nurse_id)   ON DELETE CASCADE,
    PRIMARY KEY (room_id, nurse_id)
);

-- Includes: Department M : N Health_Package (attribute: Quantity)
CREATE TABLE department_health_packages (
    department_id  INTEGER NOT NULL REFERENCES departments(department_id) ON DELETE CASCADE,
    package_id     INTEGER NOT NULL REFERENCES health_packages(package_id) ON DELETE CASCADE,
    quantity       INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    PRIMARY KEY (department_id, package_id)
);

-- =====================================================================
-- 7. INDEXES (foreign keys that are not already a primary / unique key)
-- =====================================================================
CREATE INDEX idx_pat_insurance_ins    ON patient_insurance(insurance_id);
CREATE INDEX idx_doctors_department   ON doctors(department_id);
CREATE INDEX idx_bookings_patient     ON session_bookings(patient_id);
CREATE INDEX idx_sessions_date        ON dr_sessions(session_date);
CREATE INDEX idx_med_orders_medicine  ON medicine_orders(medicine_id);
CREATE INDEX idx_pkg_orders_package   ON package_orders(package_id);
CREATE INDEX idx_presc_med_medicine   ON prescription_medicines(medicine_id);
CREATE INDEX idx_admissions_patient   ON icu_admissions(patient_id);
CREATE INDEX idx_admissions_doctor    ON icu_admissions(doctor_id);
CREATE INDEX idx_admissions_room      ON icu_admissions(room_id);
CREATE INDEX idx_vitals_nurse         ON vital_sign_logs(nurse_id);
CREATE INDEX idx_blood_req_admission  ON icu_blood_requirements(admission_id);
CREATE INDEX idx_discounts_patient    ON discounts(patient_id);
CREATE INDEX idx_payments_patient     ON payments(patient_id);

-- =====================================================================
-- 8. VIEWS for derived attributes (not stored)
-- =====================================================================
CREATE VIEW v_user_age AS
SELECT user_id, EXTRACT(YEAR FROM age(CURRENT_DATE, birth_date))::INT AS age
FROM users;

CREATE VIEW v_doctor_rating AS                      -- Doctor.Rate
SELECT d.doctor_id,
       ROUND(AVG(s.feedback_rate), 2) AS rate,
       COUNT(s.feedback_rate)         AS feedback_count
FROM doctors d
LEFT JOIN session_bookings s ON s.doctor_id = d.doctor_id
GROUP BY d.doctor_id;

CREATE VIEW v_clinic_status AS                      -- Clinic.IsAssigned
SELECT c.clinic_id, (d.doctor_id IS NOT NULL) AS is_assigned
FROM clinics c
LEFT JOIN doctors d ON d.clinic_id = c.clinic_id;

CREATE VIEW v_icu_admission_summary AS              -- ICU_Admission.Status / Total_cost
SELECT a.admit_id,
       CASE WHEN a.discharge_date IS NULL THEN 'Admitted' ELSE 'Discharged' END AS status,
       GREATEST(1, CEIL(EXTRACT(EPOCH FROM (COALESCE(a.discharge_date, CURRENT_TIMESTAMP) - a.admit_date)) / 86400))
         * r.price_per_day AS total_cost
FROM icu_admissions a
JOIN icu_rooms r ON r.room_id = a.room_id;

CREATE VIEW v_patient_payments AS                   -- Patient.Total_Paid / First_Payment
SELECT p.patient_id,
       COALESCE(SUM(py.amount), 0) AS total_paid,
       MIN(py.payment_date)        AS first_payment
FROM patients p
LEFT JOIN payments py ON py.patient_id = p.patient_id
GROUP BY p.patient_id;

COMMIT;