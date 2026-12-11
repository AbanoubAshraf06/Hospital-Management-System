import * as doctorsService from "./doctors.service.js";
import { doctorIdSchema } from "./doctors.schema.js";
import { AppError } from "../../middlewares/error.middleware.js";

// Get All Doctors
export const getAllDoctors = async (req, res, next) => {

    try {

        const doctors = await doctorsService.getAllDoctors();

        return res.status(200).json({
            message: "Doctors retrieved successfully",
            data: doctors
        });

    } catch (error) {

        next(error);
    }
};

// Get Doctor Details
export const getDoctorDetails = async (req, res, next) => {

    try {

        const result = doctorIdSchema.safeParse(
            req.params.doctorId
        );

        if (!result.success) {

            throw new AppError(
                "Invalid doctor ID",
                400
            );
        }

        const doctorId = result.data;

        const doctor = await doctorsService.getDoctorDetails(
            doctorId
        );

        return res.status(200).json({
            message: "Doctor details retrieved successfully",
            data: doctor
        });

    } catch (error) {

        next(error);
    }
};

// Update Doctor Professional
export const updateDoctorProfessional = async (
    req,
    res,
    next
) => {

    try {

        const result = doctorIdSchema.safeParse(
            req.params.doctorId
        );

        if (!result.success) {

            throw new AppError(
                "Invalid doctor ID",
                400
            );
        }

        const doctorId = result.data;

        await doctorsService.updateDoctorProfessional(
            doctorId,
            req.body
        );

        return res.status(200).json({
            message: "Doctor professional information updated successfully"
        });

    } catch (error) {

        next(error);
    }
};

// Get Own Doctor Profile
export const getOwnProfile = async (req, res, next) => {

    try {

        const doctorId = req.user.user_id ?? req.user.id;

        const profile = await doctorsService.getDoctorProfile(
            doctorId
        );

        return res.status(200).json({
            message: "Doctor profile retrieved successfully",
            data: profile
        });

    } catch (error) {

        next(error);
    }
};

// Update Own Doctor Profile
export const updateOwnProfile = async (req, res, next) => {

    try {

        const doctorId = req.user.user_id ?? req.user.id;

        const updatedProfile = await doctorsService.updateDoctorProfile(
            doctorId,
            req.body
        );

        return res.status(200).json({
            message: "Doctor profile updated successfully",
            data: updatedProfile
        });

    } catch (error) {

        next(error);
    }
};