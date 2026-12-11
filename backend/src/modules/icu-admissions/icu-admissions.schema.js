import { z } from "zod";

export const admitParamsSchema = z.object({

    admitId: z.string()
        .regex(/^[1-9]\d*$/, "Invalid admission ID")
        .transform(Number)
        .refine(
            value =>
                Number.isInteger(value) &&
                value <= 2147483647,
            {
                message: "Invalid admission ID"
            }
        )

});