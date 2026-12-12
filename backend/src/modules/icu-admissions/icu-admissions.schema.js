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

const isValidLocalTimestamp = (value) => {

    const match = value.match(
        /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?$/
    );

    if (!match) {
        return false;
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const hour = Number(match[4]);
    const minute = Number(match[5]);
    const second = Number(match[6]);

    if (
        month < 1 || month > 12 ||
        day < 1 || day > 31 ||
        hour > 23 || minute > 59 || second > 59
    ) {
        return false;
    }

    const date = new Date(Date.UTC(year, month - 1, day));

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
};

// Vital Sign Reading Route Params
export const vitalSignParamsSchema = z.object({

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
        ),

    readingTime: z.string({
        error: "Invalid reading time"
    })
        .trim()
        .refine(
            isValidLocalTimestamp,
            {
                message: "Invalid reading time"
            }
        )

});
