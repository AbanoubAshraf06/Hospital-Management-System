// Admin
import bcrypt from "bcrypt";
import * as usersRepository from "./users.repository.js";
import { AppError } from "../../middlewares/error.middleware.js";

import jwt from "jsonwebtoken";
import { createHash, randomUUID } from "node:crypto";

export const getAdminProfile = async (userId) => {

    const profile = await usersRepository.findAdminProfile(
        userId
    );

    if (!profile) {
        throw new AppError("Profile not found", 404);
    }

    return profile;
};

// Update Admin
export const updateAdminProfile = async (userId, data) => {

    try {

        const profile =
            await usersRepository.updateAdminProfile(userId, data);

        if (!profile) {
            throw new AppError("Profile not found", 404);
        }

        return profile;

    } catch (error) {

        if (error.code === "23505") {
            throw new AppError(
                "Username or email already exists",
                409
            );
        }

        throw error;
    }
};

// Change Password
export const changePassword = async (userId, data) => {

    const {
        current_password,
        new_password
    } = data;

    const oldPasswordHash =
        await usersRepository.findPasswordHashById(userId);

    if (!oldPasswordHash) {
        throw new AppError("User not found", 404);
    }

    const isPasswordValid = await bcrypt.compare(
        current_password,
        oldPasswordHash
    );

    if (!isPasswordValid) {
        throw new AppError(
            "Current password is incorrect",
            400
        );
    }

    const newPasswordHash = await bcrypt.hash(
        new_password,
        12
    );

    const newRefreshToken = jwt.sign(
        {
            sub: String(userId),
            jti: randomUUID()
        },
        process.env.JWT_REFRESH_SECRET,
        {
            algorithm: "HS256",
            expiresIn: "7d"
        }
    );

    const newTokenHash = createHash("sha256")
        .update(newRefreshToken)
        .digest("hex");

    const expiresAt = new Date(
        jwt.decode(newRefreshToken).exp * 1000
    );

    const updated = await usersRepository.updatePassword(
        userId,
        oldPasswordHash,
        newPasswordHash,
        newTokenHash,
        expiresAt
    );

    if (!updated) {
        throw new AppError(
            "Account changed, please try again",
            409
        );
    }

    return {
        refresh_token: newRefreshToken
    };
};

// Create Account
export const createAccount = async (data) => {

    const { password, ...accountData } = data;

    const passwordHash = await bcrypt.hash(password, 12);

    try {

        const user = await usersRepository.createAccount({
            ...accountData,
            password_hash: passwordHash
        });

        return user;

    } catch (error) {

        if (error.code === "23505") {
            throw new AppError(
                "Username or email already exists",
                409
            );
        }

        throw error;
    }
};

// Reset Password
export const resetPassword = async (
    adminId,
    userId,
    data
) => {

    if (Number(adminId) === userId) {

        throw new AppError(
            "Use change password to update your own password",
            400
        );
    }

    const newPasswordHash = await bcrypt.hash(
        data.new_password,
        12
    );

    const updated = await usersRepository.resetPassword(
        userId,
        newPasswordHash
    );

    if (!updated) {

        throw new AppError(
            "Account not found",
            404
        );
    }
};