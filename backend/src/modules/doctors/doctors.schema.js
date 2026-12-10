import { z } from "zod";


export const doctorIdSchema = z.string()
    .regex(/^[1-9]\d*$/, "Invalid doctor ID")
    .transform(Number)
    .refine(
        value => Number.isInteger(value) &&
                 value <= 2147483647,
        "Invalid doctor ID"
    );


const moneySchema = (field) => z.number({
    error: `${field} must be a number`
})
    .min(0, `${field} cannot be negative`)
    .max(99999999.99, `${field} exceeds maximum limit`)
    .multipleOf(0.01, `${field} must have at most two decimal places`);


export const updateDoctorProfessionalSchema = z.object({

    qualification: z.string({
        error: "Qualification must be a string"
    })
        .trim()
        .min(1, "Qualification cannot be empty")
        .max(50, "Qualification cannot exceed 50 characters")
        .optional(),

    salary: moneySchema("Salary").optional(),

    incentives: moneySchema("Incentives").optional(),

    deductions: moneySchema("Deductions").optional(),

    hire_date: z.string({
        error: "Hire date must be a string"
    })
        .date("Invalid hire date")
        .optional(),

    department_id: z.number({
        error: "Department ID must be a number or null"
    })
        .int("Department ID must be an integer")
        .positive("Invalid department ID")
        .max(2147483647, "Invalid department ID")
        .nullable()
        .optional()

}).strict().refine(

    data => Object.keys(data).length > 0,

    "At least one field must be provided"
);