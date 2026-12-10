import * as sessionsService from "./sessions.service.js";

import {
    sessionDoctorIdSchema,
    sessionStartTimeSchema
} from "./sessions.schema.js";

import { AppError } from "../../middlewares/error.middleware.js";

// Get All Sessions
export const getAllSessions = async (req, res, next) => {

    try {

        const sessions =
            await sessionsService.getAllSessions();

        return res.status(200).json({
            message: "Sessions retrieved successfully",
            data: sessions
        });

    } catch (error) {

        next(error);
    }
};

// Create Session
export const createSession = async (req, res, next) => {

    try {

        await sessionsService.createSession(req.body);

        return res.status(201).json({
            message: "Session created successfully"
        });

    } catch (error) {

        next(error);
    }
};

// Update Session
export const updateSession = async (req, res, next) => {

    try {

        const doctorResult =
            sessionDoctorIdSchema.safeParse(
                req.params.doctorId
            );


        if (!doctorResult.success) {

            throw new AppError(
                "Invalid doctor ID",
                400
            );
        }


        const startTimeResult =
            sessionStartTimeSchema.safeParse(
                req.params.startTime
            );


        if (!startTimeResult.success) {

            throw new AppError(
                "Invalid start time format",
                400
            );
        }


        await sessionsService.updateSession(
            doctorResult.data,
            startTimeResult.data,
            req.body
        );


        return res.status(200).json({
            message: "Session updated successfully"
        });

    } catch (error) {

        next(error);
    }
};