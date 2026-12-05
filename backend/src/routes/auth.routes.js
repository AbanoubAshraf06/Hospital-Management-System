import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import { login } from "../modules/auth/auth.controller.js";
import { loginSchema } from "../modules/auth/auth.schema.js";
import { validate } from "../middlewares/validate.middleware.js";

const router = Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many login attempts",
        code: "RATE_LIMIT_EXCEEDED"
    }
});

router.post("/login", loginLimiter, validate(loginSchema), login);

export default router;