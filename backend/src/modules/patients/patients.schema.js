import { z } from "zod";

export const patientIdSchema = z.string()
    .regex(/^[1-9]\d*$/, "Invalid patient ID")
    .transform(Number)
    .refine(
        value => Number.isInteger(value) &&
                 value <= 2147483647,
        "Invalid patient ID"
    );