import { z } from "zod";


export const nurseIdSchema = z.string()
    .regex(/^[1-9]\d*$/, "Invalid nurse ID")
    .transform(Number)
    .refine(
        value => Number.isInteger(value) &&
                 value <= 2147483647,
        "Invalid nurse ID"
    );


const moneySchema = (field) => z.number({
    error: `${field} must be a number`
})
    .min(0, `${field} cannot be negative`)
    .max(99999999.99, `${field} exceeds maximum limit`)
    .multipleOf(0.01, `${field} must have at most two decimal places`);


export const updateNurseProfessionalSchema = z.object({

    salary: moneySchema("Salary").optional(),

    incentives: moneySchema("Incentives").optional(),

    deductions: moneySchema("Deductions").optional(),

    hire_date: z.string({
        error: "Hire date must be a string"
    })
        .date("Invalid hire date")
        .optional(),

    room_id: z.number({
        error: "Room ID must be a number or null"
    })
        .int("Room ID must be an integer")
        .positive("Invalid room ID")
        .max(2147483647, "Invalid room ID")
        .nullable()
        .optional()

}).strict().refine(

    data => Object.keys(data).length > 0,

    "At least one field must be provided"
);