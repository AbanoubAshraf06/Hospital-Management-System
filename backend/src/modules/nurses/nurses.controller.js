import * as nursesService from "./nurses.service.js";
import { nurseIdSchema } from "./nurses.schema.js";
import { AppError } from "../../middlewares/error.middleware.js";

// Get All Nurses
export const getAllNurses = async (req, res, next) => {

    try {

        const nurses = await nursesService.getAllNurses();

        return res.status(200).json({
            message: "Nurses retrieved successfully",
            data: nurses
        });

    } catch (error) {

        next(error);
    }
};

// Get Nurse Details
export const getNurseDetails = async (req, res, next) => {

    try {

        const result = nurseIdSchema.safeParse(
            req.params.nurseId
        );

        if (!result.success) {

            throw new AppError(
                "Invalid nurse ID",
                400
            );
        }

        const nurseId = result.data;

        const nurse = await nursesService.getNurseDetails(
            nurseId
        );

        return res.status(200).json({
            message: "Nurse details retrieved successfully",
            data: nurse
        });

    } catch (error) {

        next(error);
    }
};


// Update Nurse Professional
export const updateNurseProfessional = async (req, res, next) => {

    try {

        const result = nurseIdSchema.safeParse(
            req.params.nurseId
        );

        if (!result.success) {

            throw new AppError(
                "Invalid nurse ID",
                400
            );
        }

        await nursesService.updateNurseProfessional(
            result.data,
            req.body
        );

        return res.status(200).json({
            message: "Nurse professional information updated successfully"
        });

    } catch (error) {

        next(error);
    }
};

// Get Own Nurse Profile
export const getOwnProfile = async (req, res, next) => {

    try {

        const nurseId = req.user.user_id ?? req.user.id;

        const profile = await nursesService.getNurseProfile(
            nurseId
        );

        return res.status(200).json({
            message: "Nurse profile retrieved successfully",
            data: profile
        });

    } catch (error) {

        next(error);
    }
};

// Update Own Nurse Profile
export const updateOwnProfile = async (req, res, next) => {

    try {

        const nurseId = req.user.user_id ?? req.user.id;

        const updatedProfile = await nursesService.updateNurseProfile(
            nurseId,
            req.body
        );

        return res.status(200).json({
            message: "Nurse profile updated successfully",
            data: updatedProfile
        });

    } catch (error) {

        next(error);
    }
};