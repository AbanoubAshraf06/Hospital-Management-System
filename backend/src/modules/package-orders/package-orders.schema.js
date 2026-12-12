import { z } from "zod";


const paymentIdSchema = z.string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .refine(
        value =>
            Number.isInteger(value) &&
            value <= 2147483647
    );


const paymentTimestampSchema = z.string().regex(
    /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d:[0-5]\d\.\d{6}$/,
    "Invalid timestamp format"
);


export const packageIdSchema = paymentIdSchema;


export const orderTimeSchema = z.string({
    error: "Order time must be a string"
}).regex(
    /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,6})?)?$/,
    "Invalid order time format"
);


// Pay Package Order URL Parameters

export const payPackageOrderParamsSchema = z.object({

    patientId: paymentIdSchema,

    packageId: paymentIdSchema,

    orderTime: paymentTimestampSchema
});


// Pay Package Order Body

export const payPackageOrderSchema = z.object({

    sessions: z.array(

        z.object({

            doctor_id: z.number()
                .int()
                .positive()
                .max(2147483647),

            start_time: paymentTimestampSchema

        }).strict()

    ).min(1, "At least one session is required")

}).strict().superRefine((data, ctx) => {

    const selectedSessions = new Set();

    for (const session of data.sessions) {

        const key =
            `${session.doctor_id}-${session.start_time}`;

        if (selectedSessions.has(key)) {

            ctx.addIssue({

                code: "custom",

                path: ["sessions"],

                message: "Duplicate sessions are not allowed"

            });

            return;
        }

        selectedSessions.add(key);
    }
});


// Purchase Health Package URL Parameters

export const purchasePackageParamsSchema = z.object({

    packageId: paymentIdSchema
});


// Cancel Unpaid Package Order URL Parameters

export const cancelPackageOrderParamsSchema = z.object({

    packageId: packageIdSchema,

    orderTime: orderTimeSchema
});