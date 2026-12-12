BEGIN;
DROP TABLE IF EXISTS
    vital_sign_log,
    blood_requirement,
    blood_request,
    blood_bank,
    icu_admission,
    package_orders,
    medicine_orders,
    prescription_medicine,
    prescription,
    session_booking,
    dr_session,
    department_package,
    health_package,
    medicines,
    payment,
    discount,
    discount_settings,
    patient_insurance,
    insurance,
    patient_current_medications,
    patient_previous_surgeries,
    patient_chronic_diseases,
    patient_allergies,
    patient,
    nurse,
    icu_room,
    doctor,
    department,
    users,
    clinic
CASCADE;

DROP TYPE IF EXISTS
    user_role,
    payment_type,
    discount_type
CASCADE;

CREATE TYPE user_role AS ENUM (
    'admin', 'doctor', 'nurse', 'patient'
);

CREATE TYPE payment_type AS ENUM (
    'SESSION', 'ICU_ADMISSION', 'HEALTH_PACKAGE', 'MEDICINE'
);

CREATE TYPE discount_type AS ENUM (
    'FIRST_PAYMENT', 'LOYALTY'
);


CREATE TABLE clinic (
    clinic_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    room_num  INT NOT NULL CHECK (room_num > 0),
    floor     INT NOT NULL CHECK (floor > 0),

    UNIQUE (room_num, floor)
);

CREATE TABLE users (
    user_id       INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username      VARCHAR(30) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    fname         VARCHAR(30) NOT NULL,
    lname         VARCHAR(30) NOT NULL,
    email         VARCHAR(50) UNIQUE,
    phone         VARCHAR(30) NOT NULL,
    bdate         DATE NOT NULL CHECK (bdate <= CURRENT_DATE),
    gender        CHAR(1) NOT NULL CHECK (gender IN ('M', 'F')),
    role          user_role NOT NULL,
    created_at    DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE department (
    department_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name          VARCHAR(50) NOT NULL UNIQUE,
    price         NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    manager_dr_id INT UNIQUE
);

CREATE TABLE doctor (
    doctor_id INT PRIMARY KEY
        REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,

    street        VARCHAR(50),
    city          VARCHAR(50),
    governorate   VARCHAR(50),
    qualification VARCHAR(50) NOT NULL,
    hire_date     DATE NOT NULL DEFAULT CURRENT_DATE,
    salary        NUMERIC(10,2) NOT NULL CHECK (salary >= 0),
    incentives    NUMERIC(10,2) NOT NULL DEFAULT 0
                  CHECK (incentives >= 0),
    deductions    NUMERIC(10,2) NOT NULL DEFAULT 0
                  CHECK (deductions >= 0),

    clinic_id INT UNIQUE
        REFERENCES clinic(clinic_id) ON DELETE SET NULL ON UPDATE CASCADE,

    department_id INT
        REFERENCES department(department_id) ON DELETE SET NULL ON UPDATE CASCADE
);

ALTER TABLE department 
ADD CONSTRAINT fk_department_manager FOREIGN KEY (manager_dr_id) REFERENCES doctor(doctor_id) ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE icu_room (
    room_id       INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    room_num      INT NOT NULL CHECK (room_num > 0),
    floor         INT NOT NULL CHECK (floor > 0),
    capacity      INT NOT NULL CHECK (capacity > 0),
    price_per_day NUMERIC(10,2) NOT NULL CHECK (price_per_day >= 0),
    busy_beds     INT NOT NULL DEFAULT 0,

    UNIQUE (room_num, floor),

    CHECK (busy_beds BETWEEN 0 AND capacity)
);

CREATE TABLE nurse (
    nurse_id INT PRIMARY KEY
        REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,

    street      VARCHAR(50),
    city        VARCHAR(50),
    governorate VARCHAR(50),
    hire_date   DATE NOT NULL DEFAULT CURRENT_DATE,
    salary      NUMERIC(10,2) NOT NULL CHECK (salary >= 0),
    incentives  NUMERIC(10,2) NOT NULL DEFAULT 0
                CHECK (incentives >= 0),
    deductions  NUMERIC(10,2) NOT NULL DEFAULT 0
                CHECK (deductions >= 0),

    room_id INT
        REFERENCES icu_room(room_id) ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE patient (
    patient_id INT PRIMARY KEY
        REFERENCES users(user_id) ON DELETE CASCADE ON UPDATE CASCADE,

    governorate VARCHAR(50) NOT NULL,
    city        VARCHAR(50) NOT NULL,
    street      VARCHAR(50) NOT NULL,

    blood_type VARCHAR(3)
        CHECK (
            blood_type IN ('A+', 'A-','B+', 'B-','AB+', 'AB-','O+', 'O-')
        ),

    emergency_phone VARCHAR(30)
);

CREATE TABLE patient_allergies (
    patient_id INT
        REFERENCES patient(patient_id) ON DELETE CASCADE ON UPDATE CASCADE,

    name VARCHAR(100),

    PRIMARY KEY (patient_id, name)
);


CREATE TABLE patient_chronic_diseases (
    patient_id INT
        REFERENCES patient(patient_id) ON DELETE CASCADE ON UPDATE CASCADE,

    name VARCHAR(100),

    PRIMARY KEY (patient_id, name)
);


CREATE TABLE patient_previous_surgeries (
    patient_id INT
        REFERENCES patient(patient_id) ON DELETE CASCADE ON UPDATE CASCADE,

    name VARCHAR(100),

    PRIMARY KEY (patient_id, name)
);


CREATE TABLE patient_current_medications (
    patient_id INT
        REFERENCES patient(patient_id) ON DELETE CASCADE ON UPDATE CASCADE,

    name VARCHAR(100),

    PRIMARY KEY (patient_id, name)
);

CREATE TABLE insurance (
    insurance_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    coverage_percent NUMERIC(5,2) NOT NULL
        CHECK (coverage_percent BETWEEN 0 AND 100),

    company_name  VARCHAR(100) NOT NULL,
    company_email VARCHAR(100) UNIQUE
);


CREATE TABLE patient_insurance (
    patient_id INT PRIMARY KEY
        REFERENCES patient(patient_id) ON DELETE CASCADE ON UPDATE CASCADE,

    insurance_id INT NOT NULL
        REFERENCES insurance(insurance_id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE discount_settings (
    type discount_type PRIMARY KEY,

    percent NUMERIC(5,2) NOT NULL
        CHECK (percent BETWEEN 0 AND 100)
);

CREATE TABLE discount (
    discount_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    type discount_type 
        REFERENCES discount_settings(type) ON DELETE SET NULL ON UPDATE CASCADE,

    date DATE NOT NULL DEFAULT CURRENT_DATE,

    patient_id INT 
        REFERENCES patient(patient_id) ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE payment (
    payment_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    date  DATE NOT NULL DEFAULT CURRENT_DATE,
    price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    type  payment_type NOT NULL,

    patient_id INT
        REFERENCES patient(patient_id) ON DELETE SET NULL ON UPDATE CASCADE  
);


CREATE TABLE medicines (
    medicine_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    price       NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    category    VARCHAR(50) NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE dr_session (
    doctor_id INT REFERENCES doctor(doctor_id) ON DELETE CASCADE ON UPDATE CASCADE,

    start_time TIMESTAMP,
    end_time   TIMESTAMP NOT NULL,
    is_booked  BOOLEAN NOT NULL DEFAULT FALSE,

    PRIMARY KEY (doctor_id, start_time),

    CHECK (end_time > start_time)
);

CREATE TABLE session_booking (
    doctor_id  INT,
    start_time TIMESTAMP,

    patient_id INT NOT NULL
        REFERENCES patient(patient_id) ON DELETE CASCADE ON UPDATE CASCADE,

    rate    INT CHECK (rate BETWEEN 1 AND 5),
    comment TEXT,

    is_paid BOOLEAN NOT NULL DEFAULT FALSE,

    PRIMARY KEY (doctor_id, start_time),

    FOREIGN KEY (doctor_id, start_time)
        REFERENCES dr_session(doctor_id, start_time)
        ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE prescription (
    prescription_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    doctor_notes TEXT,
    diagnosis    TEXT NOT NULL,
    dr_id        INT NOT NULL,
    start_time   TIMESTAMP NOT NULL,

    UNIQUE (dr_id, start_time),

    FOREIGN KEY (dr_id, start_time)
        REFERENCES dr_session(doctor_id, start_time)
        ON DELETE CASCADE ON UPDATE CASCADE
);


CREATE TABLE prescription_medicine (
    medicine_id INT
        REFERENCES medicines(medicine_id) ON UPDATE CASCADE,

    prescription_id INT
        REFERENCES prescription(prescription_id)
        ON DELETE CASCADE ON UPDATE CASCADE,

    PRIMARY KEY (medicine_id, prescription_id)
);

CREATE TABLE health_package (
    package_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    price      NUMERIC(10,2) NOT NULL CHECK (price >= 0)
);

CREATE TABLE department_package (
    department_id INT
        REFERENCES department(department_id) ON DELETE CASCADE ON UPDATE CASCADE,

    package_id INT
        REFERENCES health_package(package_id) ON DELETE CASCADE ON UPDATE CASCADE,

    quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),

    PRIMARY KEY (department_id, package_id)
);


CREATE TABLE medicine_orders (
    order_time TIMESTAMP DEFAULT NOW(),

    patient_id INT
        REFERENCES patient(patient_id) ON DELETE CASCADE ON UPDATE CASCADE,

    medicine_id INT
        REFERENCES medicines(medicine_id) ON DELETE CASCADE ON UPDATE CASCADE,

    quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),

    is_paid BOOLEAN NOT NULL DEFAULT FALSE,

    PRIMARY KEY (order_time, patient_id, medicine_id)
);

CREATE TABLE package_orders (
    order_time TIMESTAMP DEFAULT NOW(),

    patient_id INT
        REFERENCES patient(patient_id) ON DELETE CASCADE ON UPDATE CASCADE,

    package_id INT
        REFERENCES health_package(package_id) ON DELETE CASCADE ON UPDATE CASCADE,

    is_paid BOOLEAN NOT NULL DEFAULT FALSE,

    PRIMARY KEY (order_time, patient_id, package_id)
);

CREATE TABLE icu_admission (
    admit_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    admit_time     TIMESTAMP NOT NULL DEFAULT NOW(),
    discharge_time TIMESTAMP,

    severity_level INT NOT NULL
        CHECK (severity_level IN (1, 2, 3, 4, 5)),

    patient_id INT 
        REFERENCES patient(patient_id) ON DELETE SET NULL ON UPDATE CASCADE,

    room_id INT 
        REFERENCES icu_room(room_id) ON DELETE SET NULL ON UPDATE CASCADE,

    doctor_id INT 
        REFERENCES doctor(doctor_id) ON DELETE SET NULL ON UPDATE CASCADE,

    CHECK (
        discharge_time IS NULL
        OR discharge_time >= admit_time
    )
);

CREATE TABLE blood_bank (
    bag_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    blood_type VARCHAR(3) NOT NULL
        CHECK (
            blood_type IN ('A+', 'A-','B+', 'B-','AB+', 'AB-','O+', 'O-')
        ),

    donation_date DATE NOT NULL DEFAULT CURRENT_DATE,
    is_used       BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE blood_request (
    request_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    admission_id INT NOT NULL
        REFERENCES icu_admission(admit_id) ON DELETE CASCADE ON UPDATE CASCADE,

    doctor_id INT
        REFERENCES doctor(doctor_id) ON DELETE SET NULL ON UPDATE CASCADE,

    blood_type VARCHAR(3) NOT NULL
        CHECK (
            blood_type IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')
        ),

    quantity INT NOT NULL CHECK (quantity > 0),
    requested_at TIMESTAMP NOT NULL DEFAULT NOW(),

    status VARCHAR(10) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'FULFILLED', 'CANCELLED')),

    UNIQUE (request_id, admission_id)
);

CREATE TABLE blood_requirement (
    bag_id INT PRIMARY KEY
        REFERENCES blood_bank(bag_id) ON UPDATE CASCADE,

    admission_id INT NOT NULL
        REFERENCES icu_admission(admit_id) ON DELETE CASCADE ON UPDATE CASCADE,

    request_id INT,

    CONSTRAINT fk_blood_requirement_request
        FOREIGN KEY (request_id, admission_id)
        REFERENCES blood_request(request_id, admission_id)
        ON UPDATE CASCADE
);

CREATE TABLE vital_sign_log (
    admit_id INT
        REFERENCES icu_admission(admit_id) ON DELETE CASCADE ON UPDATE CASCADE,

    reading_time      TIMESTAMP DEFAULT NOW(),
    blood_pressure    VARCHAR(10),
    heart_rate        INT,
    oxygen_saturation NUMERIC(5,2),
    temperature       NUMERIC(4,1),

    nurse_id INT 
        REFERENCES nurse(nurse_id) ON DELETE SET NULL ON UPDATE CASCADE,

    PRIMARY KEY (admit_id, reading_time)
);

INSERT INTO discount_settings (type, percent)
VALUES
    ('FIRST_PAYMENT', 5),
    ('LOYALTY', 10);

CREATE UNIQUE INDEX IF NOT EXISTS idx_first_payment_discount
ON discount(patient_id)
WHERE type = 'FIRST_PAYMENT';

CREATE UNIQUE INDEX IF NOT EXISTS idx_active_icu_patient
ON icu_admission(patient_id)
WHERE discharge_time IS NULL;

CREATE INDEX idx_blood_request_admission
ON blood_request(admission_id);

CREATE INDEX idx_blood_request_pending
ON blood_request(admission_id)
WHERE status = 'PENDING';

CREATE INDEX idx_blood_requirement_request
ON blood_requirement(request_id);

COMMIT;