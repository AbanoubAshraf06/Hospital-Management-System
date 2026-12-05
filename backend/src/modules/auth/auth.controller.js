// Logic
import * as authService from "./auth.service.js";

export const login = async (req, res, next) => {
    try {
        const { username, password } = req.body;

        const result = await authService.login(username, password);

        res.cookie("refresh_token", result.refresh_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/api/auth"
        });

        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            message: "Login successful",
            data: {
                access_token: result.access_token,
                user: result.user
            }
        });

    } catch (error) {
        next(error);
    }
};

// Register
export const register = async (req, res, next) => {
    try {
        await authService.register(req.body);

        return res.status(201).json({
            message: "Patient registered successfully"
        });

    } catch (error) {
        next(error);
    }
};