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

// Update Nurse Profile

const USER_PROFILE_FIELDS = [
    "fname",
    "lname",
    "email",
    "phone",
    "bdate",
    "gender"
];

const NURSE_PROFILE_FIELDS = [
    "governorate",
    "city",
    "street"
];

export const updateNurseProfile = async (nurseId, updates) => {

    const userUpdates = {};
    const doctorOrNurseUpdates = {};

    for (const field of USER_PROFILE_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(updates, field)) {
            userUpdates[field] = updates[field];
        }
    }

    for (const field of NURSE_PROFILE_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(updates, field)) {
            doctorOrNurseUpdates[field] = updates[field];
        }
    }

    try {

        const updatedProfile = await nursesRepository.updateNurseProfile(
            nurseId,
            userUpdates,
            doctorOrNurseUpdates
        );

        if (!updatedProfile) {

            throw new AppError(
                "Nurse profile not found",
                404
            );
        }

        return {
            ...updatedProfile,
            salary: Number(updatedProfile.salary),
            incentives: Number(updatedProfile.incentives),
            deductions: Number(updatedProfile.deductions)
        };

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