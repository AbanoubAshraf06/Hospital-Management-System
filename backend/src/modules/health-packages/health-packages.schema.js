import { z } from "zod";

const packageDepartmentSchema = z.object({

    department_id: z.number({
        error: "Department ID must be a number"
    })
        .int("Department ID must be an integer")
        .positive("Invalid department ID")
        .max(2147483647, "Invalid department ID"),

    quantity: z.number({
        error: "Quantity must be a number"
    })
        .int("Quantity must be an integer")
        .positive("Quantity must be greater than zero")
        .max(2147483647, "Quantity is too large")

}).strict();


export const createHealthPackageSchema = z.object({

    price: z.number({
        error: "Price must be a number"
    })
        .min(0, "Price cannot be negative")
        .max(99999999.99, "Price is too large")
        .multipleOf(0.01, "Price must have at most 2 decimal places"),

    departments: z.array(packageDepartmentSchema)
        .min(1, "At least one department is required")

}).strict().refine(

    data => {

        const departmentIds = data.departments.map(
            department => department.department_id
        );

        return new Set(departmentIds).size === departmentIds.length;

    },

    {
        message: "Duplicate departments are not allowed",
        path: ["departments"]
    }

);

export const packageIdSchema = z.string()

    .regex(/^[1-9]\d*$/, "Invalid package ID")

    .transform(Number)

    .refine(
        value =>
            Number.isInteger(value) &&
            value <= 2147483647,

        "Invalid package ID"
    );


export const updateHealthPackageSchema = z.object({

    price: z.number({
        error: "Price must be a number"
    })
        .min(0, "Price cannot be negative")
        .max(99999999.99, "Price is too large")
        .multipleOf(0.01, "Price must have at most 2 decimal places")

}).strict();