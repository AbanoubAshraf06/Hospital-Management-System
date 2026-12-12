import { z } from "zod";


const idSchema = (message) => z.string()

    .regex(/^[1-9]\d*$/, message)

    .transform(Number)

    .refine(
        value =>
            Number.isInteger(value) &&
            value <= 2147483647,

        message
    );


export const orderPatientIdSchema =
    idSchema("Invalid patient ID");


export const orderMedicineIdSchema =
    idSchema("Invalid medicine ID");


export const orderTimeSchema = z.string()

    .regex(
        /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,6})?)?$/,

        "Invalid order time format"
    );

    // Order Medicine Body (Patient)

export const orderMedicineSchema = z.object({

    medicine_id: z.number({
        error: "Medicine ID must be a number"
    })
        .int("Medicine ID must be an integer")
        .positive("Medicine ID must be a positive integer")
        .max(2147483647, "Invalid medicine ID"),

    quantity: z.number({
        error: "Quantity must be a number"
    })
        .int("Quantity must be an integer")
        .min(1, "Quantity must be at least 1")
        .max(2147483647, "Quantity is too large")

}).strict();