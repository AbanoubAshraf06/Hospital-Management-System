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

// Assign Patient Insurance
export const assignPatientInsurance = async (req, res, next) => {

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

        const { insurance_id } = req.body;

        await patientsService.assignPatientInsurance(
            patientId,
            insurance_id
        );

        return res.status(200).json({
            message: "Patient insurance updated successfully"
        });

    } catch (error) {

        next(error);
    }
};

// Remove Patient Insurance
export const removePatientInsurance = async (req, res, next) => {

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

        await patientsService.removePatientInsurance(
            patientId
        );

        return res.status(200).json({
            message: "Patient insurance removed successfully"
        });

    } catch (error) {

        console.error("Remove Insurance Error:", {
        message: error.message,
        code: error.code,
        detail: error.detail,
        stack: error.stack
    });

    
        next(error);
    }
};

// Get Own Patient Profile
export const getOwnProfile = async (req, res, next) => {

    try {

        const patientId = req.user.user_id ?? req.user.id;

        const profile = await patientsService.getPatientProfile(
            patientId
        );

        return res.status(200).json({
            message: "Patient profile retrieved successfully",
            data: profile
        });

    } catch (error) {

        next(error);
    }
};

// Update Own Patient Profile
export const updateOwnProfile = async (req, res, next) => {

    try {

        const patientId = req.user.user_id ?? req.user.id;

        const updatedProfile = await patientsService.updatePatientProfile(
            patientId,
            req.body
        );

        return res.status(200).json({
            message: "Patient profile updated successfully",
            data: updatedProfile
        });

    } catch (error) {

        next(error);
    }
};

// Get Own Patient Insurance
export const getOwnInsurance = async (req, res, next) => {

    try {

        const patientId = req.user.user_id ?? req.user.id;

        const insurance = await patientsService.getPatientInsurance(
            patientId
        );

        return res.status(200).json({
            message: "Patient insurance retrieved successfully",
            data: insurance
        });

    } catch (error) {

        next(error);
    }
};

// Get Own Patient Medical Record
export const getOwnMedicalRecord = async (req, res, next) => {

    try {

        const patientId = req.user.user_id ?? req.user.id;

        const medicalRecord = await patientsService.getPatientMedicalRecord(
            patientId
        );

        return res.status(200).json({
            message: "Patient medical record retrieved successfully",
            data: medicalRecord
        });

    } catch (error) {

        next(error);
    }
};