import * as sessionsRepository from "./sessions.repository.js";
import { AppError } from "../../middlewares/error.middleware.js";

// Get All Sessions
export const getAllSessions = async () => {

    const sessions =
        await sessionsRepository.getAllSessions();

    return sessions.map(session => ({

        ...session,

        price: session.price === null
            ? null
            : Number(session.price)

    }));
};

// Create Session
export const createSession = async (data) => {

    try {

        const result =
            await sessionsRepository.createSession(data);


        if (result === "DOCTOR_NOT_FOUND") {

            throw new AppError(
                "Doctor not found",
                404
            );
        }


        if (result === "NO_DEPARTMENT") {

            throw new AppError(
                "Doctor must be assigned to a department",
                409
            );
        }


        if (result === "NO_CLINIC") {

            throw new AppError(
                "Doctor must be assigned to a clinic",
                409
            );
        }


        if (result === "INVALID_DURATION") {

            throw new AppError(
                "End time must be after start time",
                400
            );
        }


        if (result === "START_TIME_IN_PAST") {

            throw new AppError(
                "Start time must be in the future",
                400
            );
        }


        if (result === "SESSION_OVERLAP") {

            throw new AppError(
                "Session overlaps with another session for this doctor",
                409
            );
        }

    } catch (error) {

        if (
            error.code === "23505" &&
            error.constraint === "dr_session_pkey"
        ) {

            throw new AppError(
                "Session overlaps with another session for this doctor",
                409
            );
        }


        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session date or time",
                400
            );
        }


        throw error;
    }
};