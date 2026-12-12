import { z } from "zod";


const timestampSchema = (field) => z.string({
    error: `${field} must be a string`
})
    .regex(
        /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,6})?)?$/,
        `Invalid ${field.toLowerCase()} format`
    );


export const createSessionSchema = z.object({

    doctor_id: z.number({
        error: "Doctor ID must be a number"
    })
        .int("Doctor ID must be an integer")
        .positive("Invalid doctor ID")
        .max(2147483647, "Invalid doctor ID"),

    start_time: timestampSchema("Start time"),

    end_time: timestampSchema("End time")

}).strict();

export const sessionDoctorIdSchema = z.string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .refine(
        value => Number.isInteger(value) &&
                 value <= 2147483647,
        "Invalid doctor ID"
    );


export const sessionStartTimeSchema =
    timestampSchema("Start time");


export const updateSessionSchema = z.object({

    start_time: timestampSchema("Start time")
        .optional(),

    end_time: timestampSchema("End time")
        .optional()

}).strict().refine(
    data => Object.keys(data).length > 0,
    {
        message: "At least one field must be provided"
    }
);

// Add Session Feedback
export const addSessionFeedbackSchema = z.object({
    rate: z
        .number({
            required_error: "Rate is required",
            invalid_type_error: "Rate must be a number"
        })
        .int("Rate must be an integer")
        .min(1, "Rate must be at least 1")
        .max(5, "Rate must be at most 5"),

    comment: z
        .string({
            invalid_type_error: "Comment must be a string"
        })
        .trim()
        .max(1000, "Comment must not exceed 1000 characters")
        .nullable()
        .optional()
}).strict();

// Update Session Feedback
export const updateSessionFeedbackSchema = z.object({
    rate: z
        .number({
            invalid_type_error: "Rate must be a number"
        })
        .int("Rate must be an integer")
        .min(1, "Rate must be at least 1")
        .max(5, "Rate must be at most 5")
        .optional(),

    comment: z
        .string({
            invalid_type_error: "Comment must be a string"
        })
        .trim()
        .max(1000, "Comment must not exceed 1000 characters")
        .nullable()
        .optional()
})
    .strict()
    .refine(
        (data) => data.rate !== undefined || data.comment !== undefined,
        {
            message: "At least one field (rate or comment) must be provided"
        }
    );


// Doctor Session Parameters
export const doctorSessionParamsSchema = z.object({

    startTime: z.string().regex(

        /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d\.\d{6}$/,

        "Invalid session start time"

    )

});


// Create or Replace Doctor Prescription
export const upsertPrescriptionSchema = z.object({

    diagnosis: z.string({
        error: "Diagnosis must be a string"
    })
        .trim()
        .min(1, "Diagnosis is required"),


    doctor_notes: z.string({
        error: "Doctor notes must be a string"
    })
        .trim()
        .nullable()
        .optional(),


    medicine_ids: z.array(

        z.number({
            error: "Medicine ID must be a number"
        })
            .int("Medicine ID must be an integer")
            .positive("Invalid medicine ID")
            .max(2147483647, "Invalid medicine ID")

    ).refine(

        ids => new Set(ids).size === ids.length,

        {
            message: "Duplicate medicine IDs are not allowed"
        }

    )

}).strict();



// Medical Record List

const medicalRecordListSchema = (field) =>

    z.array(

        z.string({
            error: `${field} entries must be strings`
        })
            .trim()
            .min(1, `${field} entries cannot be empty`)
            .max(100, `${field} entries must not exceed 100 characters`)

    ).refine(

        values => new Set(values).size === values.length,

        {
            message: `Duplicate ${field.toLowerCase()} entries are not allowed`
        }

    );


// Update Patient Medical Record
export const updatePatientMedicalRecordSchema = z.object({

    blood_type: z.enum([

        "A+",
        "A-",
        "B+",
        "B-",
        "AB+",
        "AB-",
        "O+",
        "O-"

    ], {
        error: "Invalid blood type"
    })
        .nullable()
        .optional(),


    allergies:
        medicalRecordListSchema("Allergies")
            .optional(),


    chronic_diseases:
        medicalRecordListSchema("Chronic diseases")
            .optional(),


    previous_surgeries:
        medicalRecordListSchema("Previous surgeries")
            .optional(),


    current_medications:
        medicalRecordListSchema("Current medications")
            .optional()


}).strict().refine(

    data => Object.values(data).some(
        value => value !== undefined
    ),

    {
        message: "At least one field must be provided"
    }

);