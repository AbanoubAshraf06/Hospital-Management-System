-- =====================================================
-- Hospital / Clinic database - PostgreSQL
-- =====================================================

DROP TYPE IF EXISTS user_role CASCADE;
CREATE TYPE user_role AS ENUM ('admin', 'doctor', 'nurse', 'patient');

-- 1) Clinic
CREATE TABLE clinic (
    clinic_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    room_num  INT NOT NULL CHECK (room_num > 0),
    floor     INT NOT NULL CHECK (floor > 0),
    UNIQUE (room_num, floor)
);

-- 2) Users
CREATE TABLE users (
    user_id       INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username      VARCHAR(30) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    fname         VARCHAR(30) NOT NULL,
    lname         VARCHAR(30) NOT NULL,
    email         VARCHAR(50) UNIQUE,
    phone         VARCHAR(30) NOT NULL,
    bdate         DATE NOT NULL
                  CHECK (bdate < CURRENT_DATE),
    gender        CHAR(1) NOT NULL CHECK (gender IN ('M', 'F')),
    role          user_role NOT NULL,
    created_at    DATE DEFAULT CURRENT_DATE
);

-- 4) Department (manager FK added after doctor is created)
CREATE TABLE department (
    department_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name          VARCHAR(50) NOT NULL UNIQUE,
    price         NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    manager_dr_id INT UNIQUE
);

-- 3) Doctor  (works_in -> clinic_id, works_for -> department_id)
CREATE TABLE doctor (
    doctor_id       INT PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
    street        VARCHAR(50),
    city          VARCHAR(50),
    governorate   VARCHAR(50),
    qualification VARCHAR(50) NOT NULL,
    hire_date     DATE NOT NULL DEFAULT CURRENT_DATE,
    salary        NUMERIC(10,2) NOT NULL CHECK (salary >= 0),
    incentives    NUMERIC(10,2) DEFAULT 0,
    deductions    NUMERIC(10,2) DEFAULT 0,
    clinic_id     INT REFERENCES clinic(clinic_id) ON DELETE SET NULL,
    department_id INT REFERENCES department(department_id) ON DELETE SET NULL
);

-- manages
ALTER TABLE department
    ADD CONSTRAINT fk_department_manager
    FOREIGN KEY (manager_dr_id) REFERENCES doctor(doctor_id) ON DELETE SET NULL;

-- 14) ICU_Room
CREATE TABLE icu_room (
    room_id        INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    room_num       INT NOT NULL CHECK (room_num > 0),
    floor          INT NOT NULL CHECK (floor > 0),
    capacity       INT NOT NULL CHECK (capacity > 0),
    price_per_day  NUMERIC(10,2) NOT NULL CHECK (price_per_day >= 0),
    busy_beds INT NOT NULL DEFAULT 0,
    UNIQUE (room_num, floor),
    CHECK (busy_beds BETWEEN 0 AND capacity)
);


-- 5) Nurse  (Assigned to -> room_id)
CREATE TABLE nurse (
    nurse_id     INT PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
    street      VARCHAR(50),
    city        VARCHAR(50),
    governorate VARCHAR(50),
    hire_date   DATE NOT NULL DEFAULT CURRENT_DATE,
    salary      NUMERIC(10,2) NOT NULL CHECK (salary >= 0),
    incentives  NUMERIC(10,2) DEFAULT 0,
    deductions  NUMERIC(10,2) DEFAULT 0,
    room_id     INT REFERENCES icu_room(room_id) ON DELETE SET NULL
);

-- 6) Patient
CREATE TABLE patient (
    patient_id         INT PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
    governorate     VARCHAR(50) NOT NULL,
    city            VARCHAR(50) NOT NULL,
    street          VARCHAR(50) NOT NULL,
    blood_type      VARCHAR(3) 
                    CHECK (blood_type IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
    emergency_phone VARCHAR(30),
    rewards_used    INT DEFAULT 0
);

-- Multivalued attributes of Patient
CREATE TABLE patient_allergies (
    patient_id INT REFERENCES patient(patient_id) ON DELETE CASCADE,
    name       VARCHAR(100),
    PRIMARY KEY (patient_id, name)
);

CREATE TABLE patient_chronic_diseases (
    patient_id INT REFERENCES patient(patient_id) ON DELETE CASCADE,
    name       VARCHAR(100),
    PRIMARY KEY (patient_id, name)
);

CREATE TABLE patient_previous_surgeries (
    patient_id INT REFERENCES patient(patient_id) ON DELETE CASCADE,
    name       VARCHAR(100),
    PRIMARY KEY (patient_id, name)
);

CREATE TABLE patient_current_medications (
    patient_id INT REFERENCES patient(patient_id) ON DELETE CASCADE,
    name       VARCHAR(100),
    PRIMARY KEY (patient_id, name)
);

-- 7) Insurance
CREATE TABLE insurance (
    insurance_id     INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    coverage_percent NUMERIC(5,2) NOT NULL CHECK (coverage_percent BETWEEN 0 AND 100),
    company_name     VARCHAR(100) NOT NULL,
    company_email    VARCHAR(100) UNIQUE
);

-- patient has insurance
CREATE TABLE patient_insurance (
    patient_id   INT PRIMARY KEY REFERENCES patient(patient_id) ON DELETE CASCADE,
    insurance_id INT NOT NULL REFERENCES insurance(insurance_id) ON DELETE CASCADE
);

-- 8) Discount (rewarded -> patient_id)
CREATE TABLE discount (
    discount_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    type        VARCHAR(50) NOT NULL, 
    percent     NUMERIC(5,2) NOT NULL CHECK (percent BETWEEN 0 AND 100),
    date        DATE NOT NULL DEFAULT CURRENT_DATE,
    patient_id  INT REFERENCES patient(patient_id)
);

-- 9) Payment (makes -> patient_id)
CREATE TABLE payment (
    payment_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    date       DATE NOT NULL DEFAULT CURRENT_DATE,
    price      NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    patient_id INT REFERENCES patient(patient_id)
);

-- 10) Medicines
CREATE TABLE medicines (
    medicine_id  INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name         VARCHAR(100) NOT NULL UNIQUE,
    price        NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    category     VARCHAR(50) NOT NULL
);

-- 17) Dr_Session
CREATE TABLE dr_session (
    doctor_id  INT REFERENCES doctor(doctor_id),
    start_time TIMESTAMP,
    end_time   TIMESTAMP NOT NULL,
    is_booked  BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (doctor_id, start_time),
    CHECK (end_time > start_time)
);

-- books: patient <-> dr_session
CREATE TABLE session_booking (
    doctor_id  INT,
    start_time TIMESTAMP,
    patient_id INT NOT NULL REFERENCES patient(patient_id),
    rate       INT CHECK (rate BETWEEN 1 AND 5),
    comment    TEXT,
    PRIMARY KEY (doctor_id, start_time),
    FOREIGN KEY (doctor_id, start_time) REFERENCES dr_session(doctor_id, start_time) ON DELETE CASCADE 
);

-- 11) Prescription (has: dr_session -> prescription)
CREATE TABLE prescription (
    prescription_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    doctor_notes    TEXT,
    diagnosis       TEXT NOT NULL,
    dr_id           INT,
    start_time      TIMESTAMP NOT NULL,
    FOREIGN KEY (dr_id, start_time) REFERENCES dr_session(doctor_id, start_time) ON DELETE CASCADE
);

-- prescription includes medicine
CREATE TABLE prescription_medicine (
    medicine_id     INT REFERENCES medicines(medicine_id),
    prescription_id INT REFERENCES prescription(prescription_id) ON DELETE CASCADE,
    PRIMARY KEY (medicine_id, prescription_id)
);

-- 12) Health_Package
CREATE TABLE health_package (
    package_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    price      NUMERIC(10,2) NOT NULL CHECK (price >= 0)
);

-- department includes health_package
CREATE TABLE department_package (
    department_id INT REFERENCES department(department_id),
    package_id    INT REFERENCES health_package(package_id),
    quantity      INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
    PRIMARY KEY (department_id, package_id)
);

-- Weak entity: medicine_orders
CREATE TABLE medicine_orders (
    order_time  TIMESTAMP DEFAULT NOW(),
    patient_id  INT REFERENCES patient(patient_id),
    medicine_id INT REFERENCES medicines(medicine_id),
    quantity    INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
    PRIMARY KEY (order_date, patient_id, medicine_id)
);

-- Weak entity: package_orders
CREATE TABLE package_orders (
    order_time TIMESTAMP DEFAULT NOW(),
    patient_id INT REFERENCES patient(patient_id),
    package_id INT REFERENCES health_package(package_id),
    PRIMARY KEY (order_date, patient_id, package_id)
);

-- 15) ICU_Admission (admitted_in, assigned_to, supervises)
CREATE TABLE icu_admission (
    admit_id       INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    admit_time     TIMESTAMP NOT NULL DEFAULT NOW(),
    discharge_time TIMESTAMP,
    patient_id     INT NOT NULL REFERENCES patient(patient_id),
    room_id        INT NOT NULL REFERENCES icu_room(room_id),
    doctor_id      INT NOT NULL REFERENCES doctor(doctor_id),
    CHECK (discharge_date IS NULL OR discharge_date >= admit_date)
);

-- 13) Blood_Bank
CREATE TABLE blood_bank (
    bag_id           INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    blood_type       VARCHAR(3) NOT NULL
                     CHECK (blood_type IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
    donation_date    DATE DEFAULT CURRENT_DATE NOT NULL,
    is_used          BOOLEAN NOT NULL DEFAULT FALSE
);

-- requires: blood_bank <-> icu_admission
CREATE TABLE blood_requirement (
    bag_id       INT PRIMARY KEY REFERENCES blood_bank(bag_id),
    admission_id INT NOT NULL REFERENCES icu_admission(admit_id)
);

-- 16) Vital_Sign_Log (weak entity of ICU_Admission; records -> nurse_id)
CREATE TABLE vital_sign_log (
    admit_id          INT REFERENCES icu_admission(admit_id) ON DELETE CASCADE,
    reading_time      TIMESTAMP DEFAULT NOW(),
    blood_pressure    VARCHAR(10),
    heart_rate        INT,
    oxygen_saturation NUMERIC(5,2),
    temperature       NUMERIC(4,1),
    nurse_id          INT REFERENCES nurse(nurse_id),
    PRIMARY KEY (admit_id, reading_time)
);