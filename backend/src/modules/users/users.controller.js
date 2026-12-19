// Admin
import * as usersService from "./users.service.js";
import { accountIdSchema } from "./users.schema.js";
import { AppError } from "../../middlewares/error.middleware.js";

export const getAdminProfile = async (req, res, next) => {

    try {
        const userId = req.user.user_id;

        const profile = await usersService.getAdminProfile(
            userId
        );

        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            message: "Profile retrieved successfully",
            data: profile
        });

    } catch (error) {
        next(error);
    }
};

// Update Admin
export const updateAdminProfile = async (req, res, next) => {

    try {

        const userId = req.user.user_id;

        const profile = await usersService.updateAdminProfile(
            userId,
            req.body
        );

        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            message: "Profile updated successfully",
            data: profile
        });

    } catch (error) {

        next(error);
    }
};

// Change Password
export const changePassword = async (req, res, next) => {

    try {

        const userId = req.user.user_id;

        const result = await usersService.changePassword(
            userId,
            req.body
        );

        res.cookie("refresh_token", result.refresh_token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/api/auth"
        });

        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            message: "Password changed successfully"
        });

    } catch (error) {

        next(error);
    }
};

// Create Account
export const createAccount = async (req, res, next) => {

    try {

        const user = await usersService.createAccount(req.body);

        return res.status(201).json({
            message: "Account created successfully",
            data: user
        });

    } catch (error) {

        next(error);
    }
};

// Reset Password
export const resetPassword = async (req, res, next) => {

    try {

        const adminId = req.user.user_id;

        const result = accountIdSchema.safeParse(
            req.params.userId
        );

        if (!result.success) {

            throw new AppError(
                "Invalid user ID",
                400
            );
        }

        const userId = result.data;

        await usersService.resetPassword(
            adminId,
            userId,
            req.body
        );

        return res.status(200).json({
            message: "Password reset successfully"
        });

    } catch (error) {

        next(error);
    }
};

// Delete Account
export const deleteAccount = async (req, res, next) => {

    try {

        const adminId = req.user.user_id;

        const result = accountIdSchema.safeParse(
            req.params.userId
        );

        if (!result.success) {

            throw new AppError(
                "Invalid user ID",
                400
            );
        }

        const userId = result.data;

        await usersService.deleteAccount(
            adminId,
            userId
        );

        return res.status(200).json({
            message: "Account deleted successfully"
        });

    } catch (error) {

        next(error);
    }
};

// Get All Accounts
export const getAllAccounts = async (req, res, next) => {

    try {

        const accounts = await usersService.getAllAccounts();

        return res.status(200).json({
            message: "Accounts retrieved successfully",
            data: accounts
        });

    } catch (error) {

        next(error);
    }
};