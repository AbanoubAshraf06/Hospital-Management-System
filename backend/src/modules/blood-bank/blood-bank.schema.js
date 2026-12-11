import { z } from "zod";

export const BLOOD_TYPES = [
    "A+",
    "A-",
    "B+",
    "B-",
    "AB+",
    "AB-",
    "O+",
    "O-"
];

export const createBloodBagSchema = z.object({

    blood_type: z.enum(BLOOD_TYPES, {
        error: "Invalid blood type"
    }),

    donation_date: z.iso.date({
        error: "Invalid donation date"
    })
        .refine((value) => {
            const today = new Date().toLocaleDateString("en-CA");
            return value <= today;
        }, "Donation date cannot be in the future")
        .optional()

}).strict();