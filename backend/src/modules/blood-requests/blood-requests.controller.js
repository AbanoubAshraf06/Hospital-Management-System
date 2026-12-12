import * as bloodRequestsService
    from "./blood-requests.service.js";

import { createBloodRequestSchema }
    from "./blood-requests.schema.js";

import { admitParamsSchema }
    from "../icu-admissions/icu-admissions.schema.js";

import { AppError }
    from "../../middlewares/error.middleware.js";


export const createDoctorBloodRequest = async (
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
            createBloodRequestSchema.safeParse(req.body);


        if (!bodyResult.success) {

            throw new AppError(

                bodyResult.error.issues[0]?.message ||
                "Invalid blood request data",

                400

            );

        }


        const doctorId = req.user.user_id;

        const { admitId } = paramsResult.data;


        const bloodRequest =
            await bloodRequestsService
                .createDoctorBloodRequest(

                    doctorId,

                    admitId,

                    bodyResult.data

                );


        return res.status(201).json({

            message: "Blood request created successfully",

            data: bloodRequest

        });


    } catch (error) {

        next(error);

    }

};