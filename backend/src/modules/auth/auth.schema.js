// Login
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

// Register
export const registerSchema = z.object({
    username: z.string()
        .trim()
        .min(1, "Username is required")
        .max(30, "Username cannot exceed 30 characters"),

    password: z.string()
        .min(8, "Password must contain at least 8 characters")
        .refine(
            value => Buffer.byteLength(value, "utf8") <= 72,
            "Password exceeds maximum length"
        ),

    fname: z.string().trim().min(1).max(30),

    lname: z.string().trim().min(1).max(30),

    email: z.string().trim().email().max(50).nullish(),

    phone: z.string().trim().min(1).max(30),

    bdate: z.string().date().refine(
        value => value <= new Date().toISOString().slice(0, 10),
        "Birth date cannot be in the future"
    ),

    gender: z.enum(["M", "F"]),

    governorate: z.string().trim().min(1).max(50),

    city: z.string().trim().min(1).max(50),

    street: z.string().trim().min(1).max(50),

    blood_type: z.enum([
        "A+", "A-",
        "B+", "B-",
        "AB+", "AB-",
        "O+", "O-"
    ]).nullish(),

    emergency_phone: z.string().trim().min(1).max(30).nullish()
}).strict();