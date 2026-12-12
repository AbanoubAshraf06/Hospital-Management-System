import * as bloodRequestsService
    from "./blood-requests.service.js";

import {
    createBloodRequestSchema,
    bloodRequestParamsSchema,
    fulfillBloodRequestSchema
} from "./blood-requests.schema.js";

import { admitParamsSchema }
    from "../icu-admissions/icu-admissions.schema.js";

import { AppError }
    from "../../middlewares/error.middleware.js";


// ==================== Doctor Blood Request ====================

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


// ==================== Get Nurse Blood Requests ====================

export const getNurseBloodRequests = async (
    req,
    res,
    next
) => {

    try {

        const nurseId = req.user.user_id;


        const { assigned, requests } =
            await bloodRequestsService
                .getNurseBloodRequests(nurseId);


        return res.status(200).json({

            message: assigned
                ? "Blood requests retrieved successfully"
                : "No ICU room assigned to nurse",

            data: requests

        });


    } catch (error) {

        next(error);

    }

};


// ==================== Fulfill Blood Request ====================

export const fulfillNurseBloodRequest = async (
    req,
    res,
    next
) => {

    try {

        // Validate request ID

        const paramsResult =
            bloodRequestParamsSchema.safeParse(req.params);


        if (!paramsResult.success) {

            throw new AppError(
                "Invalid blood request ID",
                400
            );

        }


        // Validate request body

        const bodyResult =
            fulfillBloodRequestSchema.safeParse(req.body);


        if (!bodyResult.success) {

            throw new AppError(
                bodyResult.error.issues[0]?.message ||
                "Invalid blood request fulfillment data",
                400
            );

        }


        const nurseId = req.user.user_id;

        const { requestId } = paramsResult.data;


        const bloodRequest =
            await bloodRequestsService
                .fulfillNurseBloodRequest(
                    nurseId,
                    requestId,
                    bodyResult.data
                );


        return res.status(200).json({

            message:
                bloodRequest.status === "FULFILLED"
                    ? "Blood request fulfilled successfully"
                    : "Blood request partially fulfilled successfully",

            data: bloodRequest

        });


    } catch (error) {

        next(error);

    }

};