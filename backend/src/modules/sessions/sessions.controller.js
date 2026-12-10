import * as sessionsService from "./sessions.service.js";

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