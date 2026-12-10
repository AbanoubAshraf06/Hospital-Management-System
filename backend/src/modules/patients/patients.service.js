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