import { z } from "zod";


const idSchema = (message) => z.string()

    .regex(/^[1-9]\d*$/, message)

    .transform(Number)

    .refine(
        value =>
            Number.isInteger(value) &&
            value <= 2147483647,

        message
    );


export const orderPatientIdSchema =
    idSchema("Invalid patient ID");


export const orderMedicineIdSchema =
    idSchema("Invalid medicine ID");


export const orderTimeSchema = z.string()

    .regex(
        /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,6})?)?$/,

        "Invalid order time format"
    );