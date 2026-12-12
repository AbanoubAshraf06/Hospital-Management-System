import * as icuAdmissionsService
    from "./icu-admissions.service.js";

import { AppError }
    from "../../middlewares/error.middleware.js";

import { doctorSessionParamsSchema }
    from "../sessions/sessions.schema.js";

import {
    admitParamsSchema,
    createICUAdmissionSchema,
    updateICUSeveritySchema
} from "./icu-admissions.schema.js";


// Get All ICU Admissions
export const getAllIcuAdmissions = async (req, res, next) => {

    try {

        const admissions =
            await icuAdmissionsService.getAllIcuAdmissions();

        return res.status(200).json({

            message: "ICU admissions retrieved successfully",

            data: admissions

        });

    } catch (error) {

        next(error);

    }
};


// Get ICU Admission Details
export const getIcuAdmissionDetails = async (req, res, next) => {

    try {

        const parsed =
            admitParamsSchema.safeParse(req.params);


        if (!parsed.success) {

            return res.status(400).json({

                message: "Invalid admission ID"

            });

        }


        const { admitId } = parsed.data;


        const admission =
            await icuAdmissionsService
                .getIcuAdmissionDetails(admitId);


        return res.status(200).json({

            message: "ICU admission details retrieved successfully",

            data: admission

        });


    } catch (error) {

        next(error);

    }

};


// Admit Patient to ICU Room
export const createDoctorICUAdmission = async (req, res, next) => {

    try {

        // Validate Session Start Time

        const paramsResult =
            doctorSessionParamsSchema.safeParse(req.params);


        if (!paramsResult.success) {

            throw new AppError(
                "Invalid session start time",
                400
            );

        }


        // Validate Request Body

        const bodyResult =
            createICUAdmissionSchema.safeParse(req.body);


        if (!bodyResult.success) {

            throw new AppError(

                bodyResult.error.issues[0]?.message ||
                "Invalid ICU admission data",

                400

            );

        }


        const doctorId = req.user.user_id;

        const { startTime } = paramsResult.data;


        const admission =
            await icuAdmissionsService
                .createDoctorICUAdmission(
                    doctorId,
                    startTime,
                    bodyResult.data
                );


        return res.status(201).json({

            message: "ICU admission created successfully",

            data: admission

        });


    } catch (error) {

        next(error);

    }

};




// Get Doctor Supervised ICU Admissions
export const getDoctorICUAdmissions = async (req, res, next) => {

    try {

        const doctorId = req.user.user_id;


        const admissions =
            await icuAdmissionsService
                .getDoctorICUAdmissions(doctorId);


        return res.status(200).json({

            message: "ICU admissions retrieved successfully",

            data: admissions

        });


    } catch (error) {

        next(error);

    }

};




// Get Doctor ICU Admission Details
export const getDoctorICUAdmissionDetails = async (
    req,
    res,
    next
) => {

    try {

        const parsed =
            admitParamsSchema.safeParse(req.params);


        if (!parsed.success) {

            return res.status(400).json({

                message: "Invalid admission ID"

            });

        }


        const { admitId } = parsed.data;

        const doctorId = req.user.user_id;


        const admission =
            await icuAdmissionsService
                .getDoctorICUAdmissionDetails(
                    doctorId,
                    admitId
                );


        return res.status(200).json({

            message: "ICU admission details retrieved successfully",

            data: admission

        });


    } catch (error) {

        next(error);

    }

};



// Update Doctor ICU Admission Severity
export const updateDoctorICUAdmissionSeverity = async (
    req,
    res,
    next
) => {

    try {

        // Validate admission ID

        const paramsResult =
            admitParamsSchema.safeParse(req.params);


        if (!paramsResult.success) {

            throw new AppError(
                "Invalid admission ID",
                400
            );

        }


        // Validate request body

        const bodyResult =
            updateICUSeveritySchema.safeParse(req.body);


        if (!bodyResult.success) {

            throw new AppError(

                bodyResult.error.issues[0]?.message ||
                "Invalid severity level",

                400

            );

        }


        const doctorId = req.user.user_id;

        const { admitId } = paramsResult.data;

        const { severity_level } = bodyResult.data;


        const admission =
            await icuAdmissionsService
                .updateDoctorICUAdmissionSeverity(
                    doctorId,
                    admitId,
                    severity_level
                );


        return res.status(200).json({

            message: "ICU admission severity updated successfully",

            data: admission

        });


    } catch (error) {

        next(error);

    }

};