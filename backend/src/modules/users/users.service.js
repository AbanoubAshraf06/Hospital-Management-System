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

// Delete Account
export const deleteAccount = async (adminId, userId) => {

    if (Number(adminId) === userId) {

        throw new AppError(
            "You cannot delete your own account",
            400
        );
    }

    try {

        const deleted = await usersRepository.deleteAccount(userId);

        if (!deleted) {

            throw new AppError(
                "Account not found",
                404
            );
        }

    } catch (error) {

        if (error.code === "P0001") {

            if (
                error.message ===
                "Cannot change room or patient of an active admission"
            ) {

                throw new AppError(
                    "Cannot delete a patient with an active ICU admission",
                    409
                );
            }

            if (
                error.message ===
                "Admission requires a patient, room and doctor"
            ) {

                throw new AppError(
                    "Cannot delete a doctor supervising an active ICU admission",
                    409
                );
            }
        }

        if (error.code === "23503") {

            throw new AppError(
                "Account cannot be deleted due to related records",
                409
            );
        }

        throw error;
    }
};

// Get All Accounts
export const getAllAccounts = async () => {

    const accounts = await usersRepository.getAllAccounts();

    return accounts;
};