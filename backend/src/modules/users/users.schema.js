// Admin
import { z } from "zod";

export const updateAdminProfileSchema = z.object({

    username: z.string()
        .trim()
        .min(1, "Username is required")
        .max(30),

    fname: z.string()
        .trim()
        .min(1, "First name is required")
        .max(30),

    lname: z.string()
        .trim()
        .min(1, "Last name is required")
        .max(30),

    email: z.string()
        .trim()
        .email("Invalid email address")
        .max(50)
        .nullable(),

    phone: z.string()
        .trim()
        .min(1, "Phone is required")
        .max(30),

    bdate: z.string()
        .date()
        .refine(
            value => value <= new Date().toISOString().slice(0, 10),
            "Birth date cannot be in the future"
        ),

    gender: z.enum(["M", "F"])

})
.partial()
.strict()
.refine(
    data => Object.keys(data).length > 0,
    "At least one field is required"
);

// Change Password
export const changePasswordSchema = z.object({

    current_password: z.string()
        .min(1, "Current password is required")
        .refine(
            value => Buffer.byteLength(value, "utf8") <= 72,
            "Current password exceeds maximum length"
        ),

    new_password: z.string()
        .min(8, "New password must contain at least 8 characters")
        .refine(
            value => Buffer.byteLength(value, "utf8") <= 72,
            "New password exceeds maximum length"
        )

})
.strict()
.refine(
    data => data.current_password !== data.new_password,
    "New password must be different"
);