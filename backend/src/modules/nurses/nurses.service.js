import * as nursesRepository from "./nurses.repository.js";
import { AppError } from "../../middlewares/error.middleware.js";

// Get All Nurses
export const getAllNurses = async () => {

    return await nursesRepository.getAllNurses();
};

// Get Nurse Details
export const getNurseDetails = async (nurseId) => {

    const nurse = await nursesRepository.getNurseDetails(
        nurseId
    );

    if (!nurse) {

        throw new AppError(
            "Nurse not found",
            404
        );
    }

    return {
        ...nurse,

        salary: Number(nurse.salary),
        incentives: Number(nurse.incentives),
        deductions: Number(nurse.deductions)
    };
};

// Update Nurse Professional
export const updateNurseProfessional = async (nurseId, data) => {

    try {

        const updated =
            await nursesRepository.updateNurseProfessional(
                nurseId,
                data
            );

        if (!updated) {

            throw new AppError(
                "Nurse not found",
                404
            );
        }

    } catch (error) {

        if (
            error.code === "23503" &&
            error.constraint === "nurse_room_id_fkey"
        ) {

            throw new AppError(
                "ICU room not found",
                404
            );
        }

        throw error;
    }
};

// Get Nurse Profile
export const getNurseProfile = async (nurseId) => {

    const profile = await nursesRepository.getNurseProfile(
        nurseId
    );

    if (!profile) {

        throw new AppError(
            "Nurse profile not found",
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