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