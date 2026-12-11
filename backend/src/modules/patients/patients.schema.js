import { z } from "zod";

export const patientIdSchema = z.string()
    .regex(/^[1-9]\d*$/, "Invalid patient ID")
    .transform(Number)
    .refine(
        value => Number.isInteger(value) &&
                 value <= 2147483647,
        "Invalid patient ID"
    );


export const assignPatientInsuranceSchema = z.object({

    insurance_id: z.number()
        .int()
        .positive()
        .max(2147483647)

}).strict();

export const updatePatientProfileSchema = z.object({

    fname: z.string()
        .trim()
        .min(1, "First name cannot be empty")
        .max(50, "First name is too long")
        .optional(),

    lname: z.string()
        .trim()
        .min(1, "Last name cannot be empty")
        .max(50, "Last name is too long")
        .optional(),

    email: z.string()
        .trim()
        .email("Invalid email address")
        .max(100, "Email is too long")
        .optional(),

    phone: z.string()
        .trim()
        .regex(/^\d{10,15}$/, "Invalid phone number")
        .optional(),

    bdate: z.string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Birth date must be in YYYY-MM-DD format")
        .refine((value) => {
            const parsed = new Date(value);
            return !Number.isNaN(parsed.getTime()) &&
                   parsed.toISOString().startsWith(value) &&
                   parsed <= new Date();
        }, "Invalid birth date")
        .optional(),

    gender: z.enum(["M", "F"])
        .optional(),

    governorate: z.string()
        .trim()
        .min(1, "Governorate cannot be empty")
        .max(100, "Governorate is too long")
        .nullable()
        .optional(),

    city: z.string()
        .trim()
        .min(1, "City cannot be empty")
        .max(100, "City is too long")
        .nullable()
        .optional(),

    street: z.string()
        .trim()
        .min(1, "Street cannot be empty")
        .max(255, "Street is too long")
        .nullable()
        .optional(),

    blood_type: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])
        .nullable()
        .optional(),

    emergency_phone: z.string()
        .trim()
        .regex(/^\d{10,15}$/, "Invalid emergency phone number")
        .nullable()
        .optional()

})
    .strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field must be provided for update"
    );