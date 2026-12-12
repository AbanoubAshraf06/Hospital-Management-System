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


// Create ICU Admission
export const createICUAdmissionSchema = z.object({

    room_id: z.number({
        error: "Room ID must be a number"
    })
        .int("Room ID must be an integer")
        .positive("Invalid ICU room ID")
        .max(2147483647, "Invalid ICU room ID"),


    severity_level: z.number({
        error: "Severity level must be a number"
    })
        .int("Severity level must be an integer")
        .min(1, "Severity level must be between 1 and 5")
        .max(5, "Severity level must be between 1 and 5")

}).strict();


// Update ICU Admission Severity
export const updateICUSeveritySchema = z.object({

    severity_level: z.number({
        error: "Severity level must be a number"
    })
        .int("Severity level must be an integer")
        .min(1, "Severity level must be between 1 and 5")
        .max(5, "Severity level must be between 1 and 5")

}).strict();
