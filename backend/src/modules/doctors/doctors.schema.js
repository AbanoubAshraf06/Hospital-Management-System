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

export const updateDoctorProfileSchema = z.object({

    fname: z.string({
        error: "First name must be a string"
    })
        .trim()
        .min(1, "First name cannot be empty")
        .max(30, "First name must not exceed 30 characters")
        .optional(),

    lname: z.string({
        error: "Last name must be a string"
    })
        .trim()
        .min(1, "Last name cannot be empty")
        .max(30, "Last name must not exceed 30 characters")
        .optional(),

    email: z.string({
        error: "Email must be a string"
    })
        .trim()
        .email("Invalid email address")
        .max(50, "Email must not exceed 50 characters")
        .nullable()
        .optional(),

    phone: z.string({
        error: "Phone number must be a string"
    })
        .trim()
        .regex(/^\d{10,15}$/, "Invalid phone number")
        .optional(),

    bdate: z.string({
        error: "Birth date must be a string"
    })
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

    governorate: z.string({
        error: "Governorate must be a string"
    })
        .trim()
        .min(1, "Governorate cannot be empty")
        .max(50, "Governorate must not exceed 50 characters")
        .nullable()
        .optional(),

    city: z.string({
        error: "City must be a string"
    })
        .trim()
        .min(1, "City cannot be empty")
        .max(50, "City must not exceed 50 characters")
        .nullable()
        .optional(),

    street: z.string({
        error: "Street must be a string"
    })
        .trim()
        .min(1, "Street cannot be empty")
        .max(50, "Street must not exceed 50 characters")
        .nullable()
        .optional()

})
    .strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field must be provided for update"
    );