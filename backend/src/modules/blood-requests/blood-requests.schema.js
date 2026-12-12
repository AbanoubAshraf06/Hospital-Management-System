import { z } from "zod";


export const createBloodRequestSchema = z.object({

    blood_type: z.enum(
        [
            "A+", "A-",
            "B+", "B-",
            "AB+", "AB-",
            "O+", "O-"
        ],
        {
            error: "Invalid blood type"
        }
    ),

    quantity: z.number({
        error: "Quantity must be a number"
    })
        .int("Quantity must be an integer")
        .positive("Quantity must be greater than zero")
        .max(2147483647, "Invalid quantity")

}).strict();