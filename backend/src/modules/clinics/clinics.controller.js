import * as clinicsService from "./clinics.service.js";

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