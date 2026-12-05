import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
    login,
    register,
    logout,
    refresh
} from "../modules/auth/auth.controller.js";

import {
    loginSchema,
    registerSchema
} from "../modules/auth/auth.schema.js";

import { validate } from "../middlewares/validate.middleware.js";
import { csrfMiddleware } from "../middlewares/csrf.middleware.js";

const router = Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many login attempts"
    }
});

const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many registration attempts"
    }
});

const refreshLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many refresh attempts"
    }
});

router.post(
    "/login",
    loginLimiter,
    validate(loginSchema),
    login
);

router.post(
    "/register",
    registerLimiter,
    validate(registerSchema),
    register
);

router.post(
    "/logout",
    csrfMiddleware,
    logout
);

router.post(
    "/refresh",
    refreshLimiter,
    csrfMiddleware,
    refresh
);

export default router;