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

// Create Account
const baseAccountFields = {

    username: z.string()
        .trim()
        .min(1, "Username is required")
        .max(30),

    password: z.string()
        .min(8, "Password must contain at least 8 characters")
        .refine(
            value => Buffer.byteLength(value, "utf8") <= 72,
            "Password exceeds maximum length"
        ),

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
        .nullish(),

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
};

const staffFields = {

    governorate: z.string()
        .trim()
        .min(1)
        .max(50)
        .nullish(),

    city: z.string()
        .trim()
        .min(1)
        .max(50)
        .nullish(),

    street: z.string()
        .trim()
        .min(1)
        .max(50)
        .nullish(),

    salary: z.number()
        .min(0, "Salary cannot be negative")
        .max(99999999.99)
        .refine(
            value => Number(value.toFixed(2)) === value,
            "Salary must have at most two decimal places"
        )
};

export const createAccountSchema = z.discriminatedUnion("role", [

    z.object({
        ...baseAccountFields,

        role: z.literal("admin")

    }).strict(),

    z.object({
        ...baseAccountFields,
        ...staffFields,

        role: z.literal("doctor"),

        qualification: z.string()
            .trim()
            .min(1, "Qualification is required")
            .max(50)

    }).strict(),

    z.object({
        ...baseAccountFields,
        ...staffFields,

        role: z.literal("nurse")

    }).strict()

]);

// Reset Password
export const resetPasswordSchema = z.object({

    new_password: z.string()
        .min(8, "Password must contain at least 8 characters")
        .refine(
            value => Buffer.byteLength(value, "utf8") <= 72,
            "Password exceeds maximum length"
        )

}).strict();

export const accountIdSchema = z.string()
    .regex(/^[1-9]\d*$/, "Invalid user ID")
    .transform(Number)
    .refine(
        value => Number.isInteger(value) && value <= 2147483647,
        "Invalid user ID"
    );