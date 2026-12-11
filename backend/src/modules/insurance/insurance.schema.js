import { z } from "zod";

export const createInsuranceSchema = z.object({

    company_name: z.string({
        error: "Company name must be a string"
    })
        .trim()
        .min(1, "Company name is required")
        .max(100, "Company name must not exceed 100 characters"),

    company_email: z.string({
        error: "Company email must be a string"
    })
        .trim()
        .max(100, "Company email must not exceed 100 characters")
        .email("Invalid company email")
        .nullable()
        .optional(),

    coverage_percent: z.number({
        error: "Coverage percent must be a number"
    })
        .min(0, "Coverage percent cannot be negative")
        .max(100, "Coverage percent cannot exceed 100")
        .multipleOf(0.01, "Coverage percent must have at most 2 decimal places")

}).strict();


export const insuranceIdSchema = z.string()

    .regex(/^[1-9]\d*$/, "Invalid insurance ID")

    .transform(Number)

    .refine(
        value =>
            Number.isInteger(value) &&
            value <= 2147483647,

        "Invalid insurance ID"
    );


export const updateInsuranceSchema = createInsuranceSchema

    .partial()

    .strict()

    .refine(
        data => Object.keys(data).length > 0,
        {
            message: "At least one field must be provided"
        }
    );