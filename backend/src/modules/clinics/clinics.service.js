import * as clinicsRepository from "./clinics.repository.js";
import { AppError } from "../../middlewares/error.middleware.js";

// Get All Clinics
export const getAllClinics = async () => {

    return await clinicsRepository.getAllClinics();
};

// Create Clinic
export const createClinic = async (data) => {

    try {

        const result =
            await clinicsRepository.createClinic(data);

        if (result === "DOCTOR_NOT_FOUND") {

            throw new AppError(
                "Doctor not found",
                404
            );
        }

        if (result === "DOCTOR_ALREADY_ASSIGNED") {

            throw new AppError(
                "Doctor is already assigned to a clinic",
                409
            );
        }

    } catch (error) {

        if (
            error.code === "23505" &&
            error.constraint === "clinic_room_num_floor_key"
        ) {

            throw new AppError(
                "Clinic already exists at this location",
                409
            );
        }

        throw error;
    }
};

// Get Available Doctors
export const getAvailableDoctors = async () => {

    return await clinicsRepository.getAvailableDoctors();
};

// Update Clinic
export const updateClinic = async (clinicId, data) => {

    try {

        const result =
            await clinicsRepository.updateClinic(
                clinicId,
                data
            );


        if (result === "CLINIC_NOT_FOUND") {

            throw new AppError(
                "Clinic not found",
                404
            );
        }


        if (result === "DOCTOR_NOT_FOUND") {

            throw new AppError(
                "Doctor not found",
                404
            );
        }


        if (result === "DOCTOR_ALREADY_ASSIGNED") {

            throw new AppError(
                "Doctor is already assigned to another clinic",
                409
            );
        }

    } catch (error) {

        if (
            error.code === "23505" &&
            error.constraint === "clinic_room_num_floor_key"
        ) {

            throw new AppError(
                "Clinic already exists at this location",
                409
            );
        }

        throw error;
    }
};

// Delete Clinic
export const deleteClinic = async (clinicId) => {

    const deleted =
        await clinicsRepository.deleteClinic(clinicId);

    if (!deleted) {

        throw new AppError(
            "Clinic not found",
            404
        );
    }
};