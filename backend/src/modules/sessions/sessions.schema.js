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