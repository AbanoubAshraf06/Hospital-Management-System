import * as clinicsRepository from "./clinics.repository.js";

// Get All Clinics
export const getAllClinics = async () => {

    return await clinicsRepository.getAllClinics();
};