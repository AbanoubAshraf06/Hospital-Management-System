import * as medicineOrdersService
    from "./medicine-orders.service.js";

import { AppError }
    from "../../middlewares/error.middleware.js";

import {
    orderPatientIdSchema,
    orderMedicineIdSchema,
    orderTimeSchema
} from "./medicine-orders.schema.js";


// Get Unpaid Medicine Orders
export const getUnpaidMedicineOrders = async (
    req,
    res,
    next
) => {

    try {

        const orders =
            await medicineOrdersService
                .getUnpaidMedicineOrders();


        return res.status(200).json({

            message: "Unpaid medicine orders retrieved successfully",

            data: orders

        });

    } catch (error) {

        next(error);
    }
};


// Pay Medicine Order
export const payMedicineOrder = async (
    req,
    res,
    next
) => {

    try {

        const patientResult =
            orderPatientIdSchema.safeParse(
                req.params.patientId
            );


        if (!patientResult.success) {

            throw new AppError(
                "Invalid patient ID",
                400
            );
        }


        const medicineResult =
            orderMedicineIdSchema.safeParse(
                req.params.medicineId
            );


        if (!medicineResult.success) {

            throw new AppError(
                "Invalid medicine ID",
                400
            );
        }


        const timeResult =
            orderTimeSchema.safeParse(
                req.params.orderTime
            );


        if (!timeResult.success) {

            throw new AppError(
                "Invalid order time format",
                400
            );
        }


        const payment =
            await medicineOrdersService.payMedicineOrder(

                patientResult.data,

                medicineResult.data,

                timeResult.data

            );


        return res.status(200).json({

            message: "Medicine order payment recorded successfully",

            data: payment

        });

    } catch (error) {

        next(error);
    }
};

// Get Patient Medicine Orders
export const getPatientMedicineOrders = async (
    req,
    res,
    next
) => {

    try {

        const patientId = req.user.user_id ?? req.user.id;

        const orders =
            await medicineOrdersService.getPatientMedicineOrders(
                patientId
            );

        return res.status(200).json({
            message: "Medicine orders retrieved successfully",
            data: orders
        });

    } catch (error) {

        next(error);
    }
};

// Order Medicine (Patient)
export const orderMedicine = async (
    req,
    res,
    next
) => {

    try {

        const patientId = req.user.user_id ?? req.user.id;

        const order =
            await medicineOrdersService.orderMedicine(
                patientId,
                req.body
            );

        return res.status(201).json({
            message: "Medicine ordered successfully",
            data: order
        });

    } catch (error) {

        next(error);
    }
};

// Cancel Unpaid Medicine Order
export const cancelMedicineOrder = async (
    req,
    res,
    next
) => {

    try {

        const medicineResult =
            orderMedicineIdSchema.safeParse(
                req.params.medicineId
            );


        if (!medicineResult.success) {

            throw new AppError(
                "Invalid medicine ID",
                400
            );
        }


        const timeResult =
            orderTimeSchema.safeParse(
                req.params.orderTime
            );


        if (!timeResult.success) {

            throw new AppError(
                "Invalid order time format",
                400
            );
        }


        const patientId = req.user.user_id ?? req.user.id;


        await medicineOrdersService.cancelMedicineOrder(
            patientId,
            medicineResult.data,
            timeResult.data
        );


        return res.status(200).json({
            message: "Medicine order canceled successfully"
        });

    } catch (error) {

        next(error);
    }
};