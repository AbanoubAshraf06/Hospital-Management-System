import { z } from "zod";

export const loginSchema = z.object({
    username: z.string()
        .min(1, "Username is required")
        .max(30, "Username cannot exceed 30 characters"),

    password: z.string()
        .min(1, "Password is required")
        .refine(
            value => Buffer.byteLength(value, "utf8") <= 72,
            "Password exceeds maximum length"
        )
});