import { z } from "zod";


export const createMedicineSchema = z.object({

    name: z.string({
        error: "Medicine name must be a string"
    })
        .trim()
        .min(1, "Medicine name is required")
        .max(100, "Medicine name must not exceed 100 characters"),


    price: z.number({
        error: "Price must be a number"
    })
        .min(0, "Price cannot be negative")
        .max(99999999.99, "Price is too large")
        .multipleOf(0.01, "Price must have at most 2 decimal places"),


    category: z.string({
        error: "Category must be a string"
    })
        .trim()
        .min(1, "Category is required")
        .max(50, "Category must not exceed 50 characters"),


    is_available: z.boolean({
        error: "Availability must be a boolean"
    })
        .default(true)

}).strict();

export const medicineIdSchema = z.string()

    .regex(/^[1-9]\d*$/, "Invalid medicine ID")

    .transform(Number)

    .refine(
        value =>
            Number.isInteger(value) &&
            value <= 2147483647,

        "Invalid medicine ID"
    );


// Update Medicine
export const updateMedicineSchema = createMedicineSchema

    .pick({
        name: true,
        price: true,
        category: true
    })

    .extend({

        is_available: z.boolean({
            error: "Availability must be a boolean"
        })

    })

    .partial()

    .strict()

    .refine(
        data => Object.keys(data).length > 0,
        {
            message: "At least one field must be provided"
        }
    );

    // Get Available Medicines 

    export const availableMedicinesQuerySchema = z.object({

    category: z.string({
        error: "Category must be a string"
    })
        .trim()
        .min(1, "Category cannot be empty")
        .max(50, "Category must not exceed 50 characters")
        .optional(),

    search: z.string({
        error: "Search query must be a string"
    })
        .trim()
        .min(1, "Search query cannot be empty")
        .max(100, "Search query must not exceed 100 characters")
        .optional()

}).strict();