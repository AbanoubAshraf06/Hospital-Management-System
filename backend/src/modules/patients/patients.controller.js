import * as patientsService from "./patients.service.js";
import { patientIdSchema } from "./patients.schema.js";
import { AppError } from "../../middlewares/error.middleware.js";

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

// Get Patient Details
export const getPatientDetails = async (req, res, next) => {

    try {

        const result = patientIdSchema.safeParse(
            req.params.patientId
        );

        if (!result.success) {

            throw new AppError(
                "Invalid patient ID",
                400
            );
        }

        const patientId = result.data;

        const patient = await patientsService.getPatientDetails(
            patientId
        );

        return res.status(200).json({
            message: "Patient details retrieved successfully",
            data: patient
        });

    } catch (error) {

        next(error);
    }
};