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