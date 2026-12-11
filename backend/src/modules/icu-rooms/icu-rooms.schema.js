import { z } from "zod";

export const createIcuRoomSchema = z.object({

    room_num: z.number("Room number must be a number")
        .int("Room number must be an integer")
        .positive("Room number must be greater than 0")
        .max(2147483647, "Room number exceeds the allowed limit"),

    floor: z.number("Floor must be a number")
        .int("Floor must be an integer")
        .positive("Floor must be greater than 0")
        .max(2147483647, "Floor exceeds the allowed limit"),

    capacity: z.number("Capacity must be a number")
        .int("Capacity must be an integer")
        .positive("Capacity must be greater than 0")
        .max(2147483647, "Capacity exceeds the allowed limit"),

    price_per_day: z.number("Daily price must be a number")
        .min(0, "Daily price cannot be negative")
        .max(99999999.99, "Daily price exceeds the allowed limit")
        .multipleOf(0.01, "Daily price must have at most two decimal places")

}).strict();


// Update ICU Room
export const updateIcuRoomSchema = createIcuRoomSchema
    .partial()
    .refine(
        data => Object.keys(data).length > 0,
        {
            message: "At least one field must be provided"
        }
    );


// ICU Room ID
export const icuRoomParamsSchema = z.object({

    roomId: z.string()
        .regex(/^[1-9]\d*$/, "Invalid ICU room ID")
        .transform(Number)
        .refine(
            value => Number.isInteger(value) &&
                     value <= 2147483647,
            {
                message: "Invalid ICU room ID"
            }
        )

});