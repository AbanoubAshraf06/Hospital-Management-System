import { z } from "zod";


// Validate Discount Type

export const discountParamsSchema = z.object({

    type: z.enum(
        ["FIRST_PAYMENT", "LOYALTY"],
        {
            message: "Invalid discount type"
        }
    )

});


// Validate Discount Percentage

export const updateDiscountSchema = z.object({

    percent: z.number("Discount percentage must be a number")

        .min(0, "Discount percentage cannot be less than 0")

        .max(100, "Discount percentage cannot exceed 100")

        .multipleOf(
            0.01,
            "Discount percentage must have at most two decimal places"
        )

}).strict();