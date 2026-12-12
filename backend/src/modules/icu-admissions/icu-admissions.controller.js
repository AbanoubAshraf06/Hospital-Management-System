import * as icuAdmissionsService
    from "./icu-admissions.service.js";

import {
    admitParamsSchema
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

// Get Patient ICU Admissions
export const getPatientIcuAdmissions = async (req, res, next) => {

    try {

        const patientId = req.user.user_id ?? req.user.id;

        const admissions =
            await icuAdmissionsService.getPatientIcuAdmissions(
                patientId
            );

        return res.status(200).json({
            message: "ICU admissions retrieved successfully",
            data: admissions
        });

    } catch (error) {

        next(error);

    }
};

// Get Patient ICU Admission Details
export const getPatientIcuAdmissionDetails = async (req, res, next) => {

    try {

        const parsed =
            admitParamsSchema.safeParse(req.params);


        if (!parsed.success) {

            throw new AppError(
                "Invalid admission ID",
                400
            );
        }


        const { admitId } = parsed.data;

        const patientId = req.user.user_id ?? req.user.id;


        const admission =
            await icuAdmissionsService
                .getPatientIcuAdmissionDetails(
                    patientId,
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