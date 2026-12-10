import * as patientsService from "./patients.service.js";

// Get All Patients
export const getAllPatients = async (req, res, next) => {

    try {

        const patients = await patientsService.getAllPatients();

        return res.status(200).json({
            message: "Patients retrieved successfully",
            data: patients
        });

    } catch (error) {

        next(error);
    }
};