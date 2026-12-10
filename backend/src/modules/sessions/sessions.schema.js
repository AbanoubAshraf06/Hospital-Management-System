import { z } from "zod";


const timestampSchema = (field) => z.string({
    error: `${field} must be a string`
})
    .regex(
        /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,6})?)?$/,
        `Invalid ${field.toLowerCase()} format`
    );


export const createSessionSchema = z.object({

    doctor_id: z.number({
        error: "Doctor ID must be a number"
    })
        .int("Doctor ID must be an integer")
        .positive("Invalid doctor ID")
        .max(2147483647, "Invalid doctor ID"),

    start_time: timestampSchema("Start time"),

    end_time: timestampSchema("End time")

}).strict();

export const sessionDoctorIdSchema = z.string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .refine(
        value => Number.isInteger(value) &&
                 value <= 2147483647,
        "Invalid doctor ID"
    );


export const sessionStartTimeSchema =
    timestampSchema("Start time");


export const updateSessionSchema = z.object({

    start_time: timestampSchema("Start time")
        .optional(),

    end_time: timestampSchema("End time")
        .optional()

}).strict().refine(
    data => Object.keys(data).length > 0,
    {
        message: "At least one field must be provided"
    }
);