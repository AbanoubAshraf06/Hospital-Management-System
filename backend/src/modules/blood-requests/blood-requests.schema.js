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


// Blood Request ID
export const bloodRequestParamsSchema = z.object({

    requestId: z.string()
        .regex(/^[1-9]\d*$/, "Invalid blood request ID")
        .transform(Number)
        .refine(
            value =>
                Number.isInteger(value) &&
                value <= 2147483647,
            "Invalid blood request ID"
        )

});


// Fulfill Blood Request
export const fulfillBloodRequestSchema = z.object({

    bag_ids: z.array(

        z.number({
            error: "Bag ID must be a number"
        })
            .int("Bag ID must be an integer")
            .positive("Invalid blood bag ID")
            .max(2147483647, "Invalid blood bag ID")

    )
        .min(1, "At least one blood bag must be selected")
        .refine(
            ids => new Set(ids).size === ids.length,
            "Duplicate blood bag IDs are not allowed"
        )

}).strict();