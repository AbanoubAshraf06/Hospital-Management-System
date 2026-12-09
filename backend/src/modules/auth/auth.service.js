// Login
import "dotenv/config";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { createHash, randomUUID, randomBytes } from "node:crypto";

import * as authRepository from "./auth.repository.js";
import { AppError } from "../../middlewares/error.middleware.js";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

if (!ACCESS_SECRET || !REFRESH_SECRET ||
    ACCESS_SECRET.length < 32 ||
    REFRESH_SECRET.length < 32 ||
    ACCESS_SECRET === REFRESH_SECRET) {
    throw new Error("Invalid JWT secret configuration");
}

const dummyHash = await bcrypt.hash(
    randomBytes(32).toString("hex"), 12
);

export const login = async (username, password) => {

    const user = await authRepository.findUserByUsername(username);

    const isPasswordValid = await bcrypt.compare(
        password,
        user ? user.password_hash : dummyHash
    );

    if (!user || !isPasswordValid) {
   	 throw new AppError("Invalid username or password", 401);
	}

    const accessToken = jwt.sign(
        {
            sub: String(user.user_id),
            role: user.role
        },
        ACCESS_SECRET,
        {
            algorithm: "HS256",
            //expiresIn: "15m"
            expiresIn: "30s"
        }
    );

    const refreshToken = jwt.sign(
        {
            sub: String(user.user_id),
            jti: randomUUID()
        },
        REFRESH_SECRET,
        {
            algorithm: "HS256",
            expiresIn: "7d"
        }
    );

    const tokenHash = createHash("sha256")
        .update(refreshToken)
        .digest("hex");

    const expiresAt = new Date(
        Date.now() + 7 * 24 * 60 * 60 * 1000
    );

    await authRepository.saveRefreshToken(
        user.user_id,
        tokenHash,
        expiresAt
    );

    return {
        access_token: accessToken,
        refresh_token: refreshToken,
        user: {
            user_id: user.user_id,
            username: user.username,
            fname: user.fname,
            lname: user.lname,
            role: user.role
        }
    };
};


// Register
export const register = async (data) => {
    const { password, ...patientData } = data;

    const passwordHash = await bcrypt.hash(password, 12);

    try {
        await authRepository.registerPatient({
            ...patientData,
            password_hash: passwordHash
        });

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

// Logout
export const logout = async (refreshToken) => {
    if (!refreshToken) {
        return;
    }

    const tokenHash = createHash("sha256")
        .update(refreshToken)
        .digest("hex");

    await authRepository.deleteRefreshToken(tokenHash);
};

// Refresh
export const refresh = async (refreshToken) => {

    if (!refreshToken) {
        throw new AppError(
            "Refresh token is required",
            401
        );
    }

    let payload;

    try {

        payload = jwt.verify(
            refreshToken,
            REFRESH_SECRET,
            {
                algorithms: ["HS256"]
            }
        );

    } catch (error) {

        throw new AppError(
            "Invalid or expired refresh token",
            401
        );
    }

    if (
        !payload ||
        typeof payload.sub !== "string" ||
        !/^[1-9]\d*$/.test(payload.sub) ||
        Number(payload.sub) > 2147483647 ||
        typeof payload.jti !== "string" ||
        typeof payload.exp !== "number"
    ) {
        throw new AppError(
            "Invalid or expired refresh token",
            401
        );
    }

    const userId = payload.sub;

    const oldTokenHash = createHash("sha256")
        .update(refreshToken)
        .digest("hex");

    const newRefreshToken = jwt.sign(
        {
            sub: userId,
            jti: randomUUID()
        },
        REFRESH_SECRET,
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

    const user = await authRepository.rotateRefreshToken(
        oldTokenHash,
        userId,
        newTokenHash,
        expiresAt
    );

    if (!user) {
        throw new AppError(
            "Invalid or expired refresh token",
            401
        );
    }

    const newAccessToken = jwt.sign(
        {
            sub: String(user.user_id),
            role: user.role
        },
        ACCESS_SECRET,
        {
            algorithm: "HS256",
            //expiresIn: "15m"
            expiresIn: "30s"
        }
    );

    return {
        access_token: newAccessToken,
        refresh_token: newRefreshToken
    };
};