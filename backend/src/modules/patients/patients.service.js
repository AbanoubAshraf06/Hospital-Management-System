import * as patientsRepository from "./patients.repository.js";

// Get All Patients
export const getAllPatients = async () => {

    const patients = await patientsRepository.getAllPatients();

    return patients;
};