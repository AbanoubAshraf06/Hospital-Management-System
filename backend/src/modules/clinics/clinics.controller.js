import * as clinicsService from "./clinics.service.js";
import { clinicIdSchema } from "./clinics.schema.js";

import { AppError } from "../../middlewares/error.middleware.js";

// Get All Clinics
export const getAllClinics = async (req, res, next) => {

    try {

        const clinics = await clinicsService.getAllClinics();

        return res.status(200).json({
            message: "Clinics retrieved successfully",
            data: clinics
        });

    } catch (error) {

        next(error);
    }
};

// Create Clinic
export const createClinic = async (req, res, next) => {

    try {

        await clinicsService.createClinic(req.body);

        return res.status(201).json({
            message: "Clinic created successfully"
        });

    } catch (error) {

        next(error);
    }
};


// Get Available Doctors
export const getAvailableDoctors = async (req, res, next) => {

    try {

        const doctors =
            await clinicsService.getAvailableDoctors();

        return res.status(200).json({
            message: "Available doctors retrieved successfully",
            data: doctors
        });

    } catch (error) {

        next(error);
    }
};

// Update Clinic
export const updateClinic = async (req, res, next) => {

    try {

        const result = clinicIdSchema.safeParse(
            req.params.clinicId
        );


        if (!result.success) {

            throw new AppError(
                "Invalid clinic ID",
                400
            );
        }


        await clinicsService.updateClinic(
            result.data,
            req.body
        );


        return res.status(200).json({
            message: "Clinic updated successfully"
        });

    } catch (error) {

        next(error);
    }
};

// Delete Clinic
export const deleteClinic = async (req, res, next) => {

    try {

        const result = clinicIdSchema.safeParse(
            req.params.clinicId
        );

        if (!result.success) {

            throw new AppError(
                "Invalid clinic ID",
                400
            );
        }

        await clinicsService.deleteClinic(result.data);

        return res.status(200).json({
            message: "Clinic deleted successfully"
        });

    } catch (error) {

        console.error("Delete Clinic Error:", error);

        next(error);
    }
};