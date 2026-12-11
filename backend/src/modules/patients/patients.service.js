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