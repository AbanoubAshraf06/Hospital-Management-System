import * as patientsRepository from "./patients.repository.js";

import { AppError } from "../../middlewares/error.middleware.js";

// Get All Patients
export const getAllPatients = async () => {

    const patients = await patientsRepository.getAllPatients();

    return patients;
};

// Get Patient Details
export const getPatientDetails = async (patientId) => {

    const patient = await patientsRepository.getPatientDetails(
        patientId
    );

    if (!patient) {

        throw new AppError(
            "Patient not found",
            404
        );
    }

    return {
        ...patient,

        total_fees: patient.total_fees === null
            ? null
            : Number(patient.total_fees),

        total_paid: Number(patient.total_paid),

        remaining_fees: patient.remaining_fees === null
            ? null
            : Number(patient.remaining_fees)
    };
};

// Assign Patient Insurance
export const assignPatientInsurance = async (
    patientId,
    insuranceId
) => {

    try {

        await patientsRepository.assignPatientInsurance(
            patientId,
            insuranceId
        );

    } catch (error) {

        if (error.code === "23503") {

            if (
                error.constraint ===
                "patient_insurance_patient_id_fkey"
            ) {

                throw new AppError(
                    "Patient not found",
                    404
                );
            }

            if (
                error.constraint ===
                "patient_insurance_insurance_id_fkey"
            ) {

                throw new AppError(
                    "Insurance not found",
                    404
                );
            }
        }

        throw error;
    }
};

// Remove Patient Insurance
export const removePatientInsurance = async (patientId) => {

    const result = await patientsRepository.removePatientInsurance(
        patientId
    );

    if (!result.patient_exists) {

        throw new AppError(
            "Patient not found",
            404
        );
    }
};

// Get Patient Profile
export const getPatientProfile = async (patientId) => {

    const profile = await patientsRepository.getPatientProfile(
        patientId
    );

    if (!profile) {

        throw new AppError(
            "Patient profile not found",
            404
        );
    }

    return profile;
};

// Update Patient Profile

const USER_PROFILE_FIELDS = [
    "fname",
    "lname",
    "email",
    "phone",
    "bdate",
    "gender"
];

const PATIENT_PROFILE_FIELDS = [
    "governorate",
    "city",
    "street",
    "blood_type",
    "emergency_phone"
];

export const updatePatientProfile = async (patientId, updates) => {

    const userUpdates = {};
    const patientUpdates = {};

    for (const field of USER_PROFILE_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(updates, field)) {
            userUpdates[field] = updates[field];
        }
    }

    for (const field of PATIENT_PROFILE_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(updates, field)) {
            patientUpdates[field] = updates[field];
        }
    }

    try {

        const updatedProfile = await patientsRepository.updatePatientProfile(
            patientId,
            userUpdates,
            patientUpdates
        );

        if (!updatedProfile) {

            throw new AppError(
                "Patient profile not found",
                404
            );
        }

        return updatedProfile;

    } catch (error) {

        if (error.code === "23505") {

            if (error.constraint?.includes("email")) {

                throw new AppError(
                    "Email is already in use",
                    409
                );
            }

            if (error.constraint?.includes("phone")) {

                throw new AppError(
                    "Phone number is already in use",
                    409
                );
            }

            throw new AppError(
                "Duplicate value violates unique constraint",
                409
            );
        }

        throw error;
    }
};

// Get Patient Insurance
export const getPatientInsurance = async (patientId) => {

    const row = await patientsRepository.getPatientInsurance(
        patientId
    );

    if (!row) {

        throw new AppError(
            "Patient not found",
            404
        );
    }

    if (!row.insurance_id) {

        return null;
    }

    return {
        insurance_id: row.insurance_id,
        company_name: row.company_name,
        company_email: row.company_email,
        coverage_percent: Number(row.coverage_percent)
    };
};


// Get Patient Medical Record
export const getPatientMedicalRecord = async (patientId) => {

    const medicalRecord = await patientsRepository.getPatientMedicalRecord(
        patientId
    );

    if (!medicalRecord) {

        throw new AppError(
            "Patient not found",
            404
        );
    }

    return medicalRecord;
};