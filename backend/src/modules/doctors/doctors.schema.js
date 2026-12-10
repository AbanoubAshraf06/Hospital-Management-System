import { z } from "zod";

export const doctorIdSchema = z.string()
    .regex(/^[1-9]\d*$/, "Invalid doctor ID")
    .transform(Number)
    .refine(
        value => Number.isInteger(value) &&
                 value <= 2147483647,
        "Invalid doctor ID"
    );