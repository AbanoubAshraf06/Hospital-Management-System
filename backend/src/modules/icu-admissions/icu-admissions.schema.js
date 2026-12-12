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

const isValidBloodPressure = (value) => {

    const match = value.match(/^(\d{2,3})\/(\d{2,3})$/);

    if (!match) {
        return false;
    }

    const systolic = Number(match[1]);
    const diastolic = Number(match[2]);

    return (
        systolic >= 40 &&
        systolic <= 300 &&
        diastolic >= 20 &&
        diastolic <= 200 &&
        systolic > diastolic
    );
};

// Create Vital Sign Reading
export const createVitalSignSchema = z.object({

    blood_pressure: z.string({
        error: "Blood pressure must be a string"
    })
        .trim()
        .max(10, "Blood pressure must be at most 10 characters")
        .refine(
            isValidBloodPressure,
            {
                message: "Blood pressure must be in systolic/diastolic format (e.g. 120/80) with valid values"
            }
        )
        .nullable()
        .optional(),

    heart_rate: z.number({
        error: "Heart rate must be a number"
    })
        .int("Heart rate must be an integer")
        .min(20, "Heart rate must be between 20 and 300 bpm")
        .max(300, "Heart rate must be between 20 and 300 bpm")
        .nullable()
        .optional(),

    oxygen_saturation: z.number({
        error: "Oxygen saturation must be a number"
    })
        .finite("Oxygen saturation must be a valid number")
        .min(0, "Oxygen saturation must be between 0 and 100")
        .max(100, "Oxygen saturation must be between 0 and 100")
        .refine(
            value =>
                Math.abs(value * 100 - Math.round(value * 100)) < 1e-9,
            {
                message: "Oxygen saturation can have at most 2 decimal places"
            }
        )
        .nullable()
        .optional(),

    temperature: z.number({
        error: "Temperature must be a number"
    })
        .finite("Temperature must be a valid number")
        .min(25, "Temperature must be between 25.0 and 45.0 °C")
        .max(45, "Temperature must be between 25.0 and 45.0 °C")
        .refine(
            value =>
                Math.abs(value * 10 - Math.round(value * 10)) < 1e-9,
            {
                message: "Temperature can have at most 1 decimal place"
            }
        )
        .nullable()
        .optional()

})
    .strict()
    .refine(
        (data) =>
            (data.blood_pressure !== undefined && data.blood_pressure !== null) ||
            (data.heart_rate !== undefined && data.heart_rate !== null) ||
            (data.oxygen_saturation !== undefined && data.oxygen_saturation !== null) ||
            (data.temperature !== undefined && data.temperature !== null),
        {
            message: "At least one vital sign measurement is required"
        }
    );

    // Partially Update Vital Sign Reading
export const updateVitalSignSchema = z.object({

    blood_pressure: z.string({
        error: "Blood pressure must be a string"
    })
        .trim()
        .max(10, "Blood pressure must be at most 10 characters")
        .refine(
            isValidBloodPressure,
            {
                message: "Blood pressure must be in systolic/diastolic format (e.g. 120/80) with valid values"
            }
        )
        .nullable()
        .optional(),

    heart_rate: z.number({
        error: "Heart rate must be a number"
    })
        .int("Heart rate must be an integer")
        .min(20, "Heart rate must be between 20 and 300 bpm")
        .max(300, "Heart rate must be between 20 and 300 bpm")
        .nullable()
        .optional(),

    oxygen_saturation: z.number({
        error: "Oxygen saturation must be a number"
    })
        .finite("Oxygen saturation must be a valid number")
        .min(0, "Oxygen saturation must be between 0 and 100")
        .max(100, "Oxygen saturation must be between 0 and 100")
        .refine(
            value =>
                Math.abs(value * 100 - Math.round(value * 100)) < 1e-9,
            {
                message: "Oxygen saturation can have at most 2 decimal places"
            }
        )
        .nullable()
        .optional(),

    temperature: z.number({
        error: "Temperature must be a number"
    })
        .finite("Temperature must be a valid number")
        .min(25, "Temperature must be between 25.0 and 45.0 °C")
        .max(45, "Temperature must be between 25.0 and 45.0 °C")
        .refine(
            value =>
                Math.abs(value * 10 - Math.round(value * 10)) < 1e-9,
            {
                message: "Temperature can have at most 1 decimal place"
            }
        )
        .nullable()
        .optional()

})
    .strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        {
            message: "At least one vital sign field must be provided for update"
        }
    );
