import * as sessionsService from "./sessions.service.js";

import {
    sessionDoctorIdSchema,
    sessionStartTimeSchema,
    doctorSessionParamsSchema,
    upsertPrescriptionSchema,
    updatePatientMedicalRecordSchema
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

// Get Doctor's Own Sessions
export const getDoctorSessions = async (req, res, next) => {

    try {

        const doctorId = req.user.user_id;


        const sessions =
            await sessionsService.getDoctorSessions(
                doctorId
            );


        return res.status(200).json({

            message: "Sessions retrieved successfully",

            data: sessions

        });


    } catch (error) {

        next(error);

    }

};



// Get Booked Patient Medical Record
export const getSessionPatientMedicalRecord = async (
    req,
    res,
    next
) => {

    try {

        const parsed =
            doctorSessionParamsSchema.safeParse(
                req.params
            );


        if (!parsed.success) {

            return res.status(400).json({

                message: "Invalid session start time"

            });

        }


        const doctorId = req.user.user_id;

        const { startTime } = parsed.data;


        const medicalRecord =
            await sessionsService
                .getSessionPatientMedicalRecord(
                    doctorId,
                    startTime
                );


        return res.status(200).json({

            message: "Patient medical record retrieved successfully",

            data: medicalRecord

        });


    } catch (error) {

        next(error);

    }

};



// Get Doctor Session Feedback
export const getDoctorSessionFeedback = async (
    req,
    res,
    next
) => {

    try {

        const parsed =
            doctorSessionParamsSchema.safeParse(
                req.params
            );


        if (!parsed.success) {

            return res.status(400).json({
                message: "Invalid session start time"
            });

        }


        const doctorId = req.user.user_id;

        const { startTime } = parsed.data;


        const feedback =
            await sessionsService
                .getDoctorSessionFeedback(
                    doctorId,
                    startTime
                );


        return res.status(200).json({

            message: "Session feedback retrieved successfully",

            data: feedback

        });


    } catch (error) {

        next(error);

    }

};




// Get Doctor Session Prescription
export const getDoctorSessionPrescription = async (
    req,
    res,
    next
) => {

    try {

        const parsed =
            doctorSessionParamsSchema.safeParse(
                req.params
            );


        if (!parsed.success) {

            return res.status(400).json({

                message: "Invalid session start time"

            });

        }


        const doctorId = req.user.user_id;

        const { startTime } = parsed.data;


        const prescription =
            await sessionsService
                .getDoctorSessionPrescription(
                    doctorId,
                    startTime
                );


        return res.status(200).json({

            message: "Session prescription retrieved successfully",

            data: prescription

        });


    } catch (error) {

        next(error);

    }

};


// Create or Replace Doctor Prescription
export const upsertDoctorSessionPrescription = async (
    req,
    res,
    next
) => {

    try {


        // Validate URL Parameters

        const paramsResult =
            doctorSessionParamsSchema.safeParse(
                req.params
            );


        if (!paramsResult.success) {

            throw new AppError(
                "Invalid session start time",
                400
            );

        }


        // Validate Request Body

        const bodyResult =
            upsertPrescriptionSchema.safeParse(
                req.body
            );


        if (!bodyResult.success) {

            throw new AppError(

                bodyResult.error.issues[0]?.message ||
                "Invalid prescription data",

                400

            );

        }


        const doctorId = req.user.user_id;

        const { startTime } = paramsResult.data;


        const data = {

            ...bodyResult.data,

            doctor_notes:
                bodyResult.data.doctor_notes || null

        };


        const result =
            await sessionsService
                .upsertDoctorSessionPrescription(
                    doctorId,
                    startTime,
                    data
                );


        const isCreated =
            result.status === "CREATED";


        return res.status(
            isCreated ? 201 : 200
        ).json({

            message: isCreated
                ? "Prescription created successfully"
                : "Prescription updated successfully",

            data: result.data

        });


    } catch (error) {

        next(error);

    }

};



// Update Booked Patient Medical Record
export const updateSessionPatientMedicalRecord = async (
    req,
    res,
    next
) => {

    try {


        // Validate URL Parameters

        const paramsResult =
            doctorSessionParamsSchema.safeParse(
                req.params
            );


        if (!paramsResult.success) {

            throw new AppError(
                "Invalid session start time",
                400
            );

        }


        // Validate Request Body

        const bodyResult =
            updatePatientMedicalRecordSchema.safeParse(
                req.body
            );


        if (!bodyResult.success) {

            throw new AppError(

                bodyResult.error.issues[0]?.message ||
                "Invalid medical record data",

                400

            );

        }


        const doctorId = req.user.user_id;

        const { startTime } = paramsResult.data;


        const medicalRecord =
            await sessionsService
                .updateSessionPatientMedicalRecord(
                    doctorId,
                    startTime,
                    bodyResult.data
                );


        return res.status(200).json({

            message: "Patient medical record updated successfully",

            data: medicalRecord

        });


    } catch (error) {

        next(error);

    }

};