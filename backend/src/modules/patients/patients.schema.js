import { z } from "zod";

export const patientIdSchema = z.string()
    .regex(/^[1-9]\d*$/, "Invalid patient ID")
    .transform(Number)
    .refine(
        value => Number.isInteger(value) &&
                 value <= 2147483647,
        "Invalid patient ID"
    );


export const assignPatientInsuranceSchema = z.object({

    insurance_id: z.number()
        .int()
        .positive()
        .max(2147483647)

}).strict();