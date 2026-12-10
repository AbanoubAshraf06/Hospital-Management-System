import { z } from "zod";


export const createClinicSchema = z.object({

    room_num: z.number({
        error: "Room number must be a number"
    })
        .int("Room number must be an integer")
        .positive("Invalid room number")
        .max(2147483647, "Invalid room number"),

    floor: z.number({
        error: "Floor must be a number"
    })
        .int("Floor must be an integer")
        .positive("Invalid floor")
        .max(2147483647, "Invalid floor"),

    doctor_id: z.number({
        error: "Doctor ID must be a number or null"
    })
        .int("Doctor ID must be an integer")
        .positive("Invalid doctor ID")
        .max(2147483647, "Invalid doctor ID")
        .nullable()
        .optional()

}).strict();


export const clinicIdSchema = z.string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .refine(
        value => Number.isInteger(value) &&
                 value <= 2147483647,
        "Invalid clinic ID"
    );


export const updateClinicSchema = z.object({

    room_num: z.number({
        error: "Room number must be a number"
    })
        .int("Room number must be an integer")
        .positive("Invalid room number")
        .max(2147483647, "Invalid room number")
        .optional(),

    floor: z.number({
        error: "Floor must be a number"
    })
        .int("Floor must be an integer")
        .positive("Invalid floor")
        .max(2147483647, "Invalid floor")
        .optional(),

    doctor_id: z.number({
        error: "Doctor ID must be a number or null"
    })
        .int("Doctor ID must be an integer")
        .positive("Invalid doctor ID")
        .max(2147483647, "Invalid doctor ID")
        .nullable()
        .optional()

}).strict().refine(
    data => Object.keys(data).length > 0,
    {
        message: "At least one field must be provided"
    }
);