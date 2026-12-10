import { z } from "zod";


export const departmentIdSchema = z.string()
    .regex(/^[1-9]\d*$/, "Invalid department ID")
    .transform(Number)
    .refine(
        value => Number.isInteger(value) &&
                 value <= 2147483647,
        "Invalid department ID"
    );


const nameSchema = z.string({
    error: "Department name must be a string"
})
    .trim()
    .min(1, "Department name cannot be empty")
    .max(50, "Department name cannot exceed 50 characters");


const priceSchema = z.number({
    error: "Price must be a number"
})
    .min(0, "Price cannot be negative")
    .max(99999999.99, "Price exceeds maximum limit")
    .multipleOf(0.01, "Price must have at most two decimal places");


export const createDepartmentSchema = z.object({

    name: nameSchema,

    price: priceSchema

}).strict();


export const updateDepartmentSchema = z.object({

    name: nameSchema.optional(),

    price: priceSchema.optional(),

    manager_dr_id: z.number({
        error: "Manager doctor ID must be a number or null"
    })
        .int("Manager doctor ID must be an integer")
        .positive("Invalid manager doctor ID")
        .max(2147483647, "Invalid manager doctor ID")
        .nullable()
        .optional()

}).strict().refine(

    data => Object.keys(data).length > 0,

    "At least one field must be provided"
);