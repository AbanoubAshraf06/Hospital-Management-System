import * as doctorsRepository from "./doctors.repository.js";
import { AppError } from "../../middlewares/error.middleware.js";

// Get All Doctors
export const getAllDoctors = async () => {

    const doctors = await doctorsRepository.getAllDoctors();

    return doctors;
};

// Get Doctor Details
export const getDoctorDetails = async (doctorId) => {

    const doctor = await doctorsRepository.getDoctorDetails(
        doctorId
    );

    if (!doctor) {

        throw new AppError(
            "Doctor not found",
            404
        );
    }

    return {
        ...doctor,
        salary: Number(doctor.salary),
        incentives: Number(doctor.incentives),
        deductions: Number(doctor.deductions)
    };
};


// Update Doctor Professional
export const updateDoctorProfessional = async (
    doctorId,
    data
) => {

    try {

        const result =
            await doctorsRepository.updateDoctorProfessional(
                doctorId,
                data
            );

        if (result === "NOT_FOUND") {

            throw new AppError(
                "Doctor not found",
                404
            );
        }

        if (result === "DEPARTMENT_MANAGER") {

            throw new AppError(
                "Cannot change department while doctor is its manager",
                409
            );
        }

    } catch (error) {

        if (
            error.code === "23503" &&
            error.constraint ===
                "doctor_department_id_fkey"
        ) {

            throw new AppError(
                "Department not found",
                404
            );
        }

        throw error;
    }
};

// Get Doctor Profile
export const getDoctorProfile = async (doctorId) => {

    const profile = await doctorsRepository.getDoctorProfile(
        doctorId
    );

    if (!profile) {

        throw new AppError(
            "Doctor profile not found",
            404
        );
    }

    return {
        ...profile,
        salary: Number(profile.salary),
        incentives: Number(profile.incentives),
        deductions: Number(profile.deductions)
    };
};