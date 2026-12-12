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


// Delete Session
export const deleteSession = async (req, res, next) => {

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


        await sessionsService.deleteSession(
            doctorResult.data,
            startTimeResult.data
        );


        return res.status(200).json({
            message: "Session deleted successfully"
        });

    } catch (error) {

        next(error);
    }
};

// Pay Session
export const paySession = async (req, res, next) => {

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


        const payment =
            await sessionsService.paySession(
                doctorResult.data,
                startTimeResult.data
            );


        return res.status(200).json({

            message: "Session payment recorded successfully",

            data: payment

        });

    } catch (error) {

        next(error);
    }
};

// Get Available Sessions for Patient
export const getAvailableSessions = async (req, res, next) => {

    try {

        const sessions =
            await sessionsService.getAvailableSessions(
                req.user.user_id
            );

        return res.status(200).json({
            message: "Available sessions retrieved successfully",
            data: sessions
        });

    } catch (error) {

        next(error);
    }
};

// Get Patient Booked Sessions
export const getPatientSessions = async (req, res, next) => {

    try {

        const sessions =
            await sessionsService.getPatientSessions(
                req.user.user_id
            );

        return res.status(200).json({
            message: "Booked sessions retrieved successfully",
            data: sessions
        });

    } catch (error) {

        next(error);
    }
};

// Book Normal Session
export const bookSession = async (req, res, next) => {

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


        const booking =
            await sessionsService.bookSession(
                req.user.user_id,
                doctorResult.data,
                startTimeResult.data
            );


        return res.status(201).json({
            message: "Session booked successfully",
            data: booking
        });

    } catch (error) {

        next(error);
    }
};

// Cancel Session Booking
export const cancelSessionBooking = async (req, res, next) => {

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


        await sessionsService.cancelSessionBooking(
            req.user.user_id,
            doctorResult.data,
            startTimeResult.data
        );


        return res.status(200).json({
            message: "Session booking canceled successfully"
        });

    } catch (error) {

        next(error);
    }
};

// Get Session Feedback
export const getSessionFeedback = async (req, res, next) => {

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


        const feedback =
            await sessionsService.getSessionFeedback(
                req.user.user_id,
                doctorResult.data,
                startTimeResult.data
            );


        return res.status(200).json({
            message: "Session feedback retrieved successfully",
            data: feedback
        });

    } catch (error) {

        next(error);
    }
};

// Add Session Feedback
export const addSessionFeedback = async (req, res, next) => {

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


        const {
            rate,
            comment
        } = req.body;

        const normalizedComment =
            typeof comment === "string" && comment.trim() !== ""
                ? comment.trim()
                : null;


        const feedback =
            await sessionsService.addSessionFeedback(
                req.user.user_id,
                doctorResult.data,
                startTimeResult.data,
                rate,
                normalizedComment
            );


        return res.status(201).json({
            message: "Session feedback added successfully",
            data: feedback
        });

    } catch (error) {

        next(error);
    }
};

// Update Session Feedback
export const updateSessionFeedback = async (req, res, next) => {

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


        const {
            rate,
            comment
        } = req.body;

        let normalizedComment;

        if (comment === undefined) {
            normalizedComment = undefined;
        } else if (comment === null) {
            normalizedComment = null;
        } else {
            normalizedComment =
                comment.trim() !== ""
                    ? comment.trim()
                    : null;
        }


        const feedback =
            await sessionsService.updateSessionFeedback(
                req.user.user_id,
                doctorResult.data,
                startTimeResult.data,
                rate,
                normalizedComment
            );


        return res.status(200).json({
            message: "Session feedback updated successfully",
            data: feedback
        });

    } catch (error) {

        next(error);
    }
};

// Delete Session Feedback
export const deleteSessionFeedback = async (req, res, next) => {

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


        await sessionsService.deleteSessionFeedback(
            req.user.user_id,
            doctorResult.data,
            startTimeResult.data
        );


        return res.status(200).json({
            message: "Session feedback deleted successfully"
        });

    } catch (error) {

        next(error);
    }
};

// View Session Prescription
export const getSessionPrescription = async (req, res, next) => {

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


        const prescription =
            await sessionsService.getSessionPrescription(
                req.user.user_id,
                doctorResult.data,
                startTimeResult.data
            );


        return res.status(200).json({
            message: "Session prescription retrieved successfully",
            data: prescription
        });

    } catch (error) {

        next(error);
    }
};