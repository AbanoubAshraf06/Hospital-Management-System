// Users
import jwt from "jsonwebtoken";
import * as authRepository from "../modules/auth/auth.repository.js";

export const authenticate = async (req, res, next) => {

    const authorization = req.get("Authorization");

    if (!authorization) {
        return res.status(401).json({
            message: "Access token is required"
        });
    }

    const match = authorization.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
        return res.status(401).json({
            message: "Invalid access token"
        });
    }

    const accessToken = match[1];

    let payload;

    try {
        payload = jwt.verify(
            accessToken,
            process.env.JWT_ACCESS_SECRET,
            {
                algorithms: ["HS256"]
            }
        );

    } catch (error) {

        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                message: "Access token expired"
            });
        }

        return res.status(401).json({
            message: "Invalid access token"
        });
    }

    if (
        !payload ||
        typeof payload.sub !== "string" ||
        !/^[1-9]\d*$/.test(payload.sub) ||
        Number(payload.sub) > 2147483647 ||
        typeof payload.exp !== "number"
    ) {
        return res.status(401).json({
            message: "Invalid access token"
        });
    }

    try {
        const user = await authRepository.findUserIdentityById(
            payload.sub
        );

        if (!user) {
            return res.status(401).json({
                message: "User no longer exists"
            });
        }

        req.user = user;

        next();

    } catch (error) {
        next(error);
    }
};