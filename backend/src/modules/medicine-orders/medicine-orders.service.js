import * as medicineOrdersRepository
    from "./medicine-orders.repository.js";

import { AppError }
    from "../../middlewares/error.middleware.js";


// Get Unpaid Medicine Orders
export const getUnpaidMedicineOrders = async () => {

    const orders =
        await medicineOrdersRepository
            .getUnpaidMedicineOrders();

    return orders.map(order => ({

        ...order,

        unit_price: Number(order.unit_price),

        total_price: Number(order.total_price),

        reward_discount_percent:
            order.reward_discount_percent === null
                ? null
                : Number(order.reward_discount_percent),

        insurance_percent:
            order.insurance_percent === null
                ? null
                : Number(order.insurance_percent),

        discount_percent:
            order.discount_percent === null
                ? null
                : Number(order.discount_percent),

        discount_amount:
            order.discount_amount === null
                ? null
                : Number(order.discount_amount),

        final_price:
            order.final_price === null
                ? null
                : Number(order.final_price)

    }));
};


// Pay Medicine Order
export const payMedicineOrder = async (
    patientId,
    medicineId,
    orderTime
) => {

    try {

        const result =
            await medicineOrdersRepository.payMedicineOrder(
                patientId,
                medicineId,
                orderTime
            );


        switch (result.status) {

            case "PATIENT_NOT_FOUND":

                throw new AppError(
                    "Patient not found",
                    404
                );


            case "MEDICINE_NOT_FOUND":

                throw new AppError(
                    "Medicine not found",
                    404
                );


            case "ORDER_NOT_FOUND":

                throw new AppError(
                    "Medicine order not found",
                    404
                );


            case "ALREADY_PAID":

                throw new AppError(
                    "Medicine order is already paid",
                    409
                );


            case "DISCOUNT_UNAVAILABLE":

                throw new AppError(
                    "Cannot determine payment discount",
                    409
                );


            case "TOTAL_TOO_LARGE":

                throw new AppError(
                    "Total order price exceeds payment limit",
                    409
                );


            case "PAID":

                return result.data;


            default:

                throw new AppError(
                    "Internal server error",
                    500
                );
        }

    } catch (error) {

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid order date or time",
                400
            );
        }


        throw error;
    }
};

// Get Patient Medicine Orders
export const getPatientMedicineOrders = async (patientId) => {

    try {

        const result =
            await medicineOrdersRepository.getPatientMedicineOrders(
                patientId
            );


        if (result.status === "PATIENT_NOT_FOUND") {

            throw new AppError(
                "Patient not found",
                404
            );
        }


        if (result.status !== "OK") {

            throw new AppError(
                "Internal server error",
                500
            );
        }


        return result.data.map(order => ({

            ...order,

            quantity: Number(order.quantity),

            unit_price: order.unit_price === null
                ? null
                : Number(order.unit_price),

            total_price: order.total_price === null
                ? null
                : Number(order.total_price),

            reward_discount_percent:
                order.reward_discount_percent === null
                    ? null
                    : Number(order.reward_discount_percent),

            insurance_percent:
                order.insurance_percent === null
                    ? null
                    : Number(order.insurance_percent),

            discount_percent:
                order.discount_percent === null
                    ? null
                    : Number(order.discount_percent),

            discount_amount:
                order.discount_amount === null
                    ? null
                    : Number(order.discount_amount),

            final_price:
                order.final_price === null
                    ? null
                    : Number(order.final_price)

        }));

    } catch (error) {

        throw error;
    }
};

// Order Medicine (Patient)
export const orderMedicine = async (
    patientId,
    data
) => {

    const result =
        await medicineOrdersRepository.orderMedicine(
            patientId,
            data.medicine_id,
            data.quantity
        );


    const errors = {

        PATIENT_NOT_FOUND: [
            "Patient not found",
            404
        ],

        MEDICINE_NOT_FOUND: [
            "Medicine not found",
            404
        ],

        ORDER_NOT_FOUND: [
            "Medicine order not found",
            404
        ],

        MEDICINE_UNAVAILABLE: [
            "Medicine is currently unavailable",
            409
        ],

        TOTAL_TOO_LARGE: [
            "Total order price exceeds payment limit",
            409
        ],

        CONCURRENT_ORDER: [
            "Please wait a moment before ordering the same medicine again",
            409
        ],

        CONCURRENT_UPDATE: [
            "Data changed while placing order. Please refresh and try again",
            409
        ]
    };


    if (errors[result.status]) {

        const [message, statusCode] =
            errors[result.status];

        throw new AppError(
            message,
            statusCode
        );
    }


    if (result.status !== "CREATED") {

        throw new AppError(
            "Internal server error",
            500
        );
    }


    const order = result.data;


    return {

        medicine_id: order.medicine_id,

        medicine_name: order.medicine_name,

        category: order.category,

        is_available: order.is_available,

        order_time: order.order_time,

        quantity: Number(order.quantity),

        unit_price: Number(order.unit_price),

        total_price: Number(order.total_price),

        is_paid: order.is_paid,

        discount_type: order.discount_type,

        reward_discount_percent:
            order.reward_discount_percent === null
                ? null
                : Number(order.reward_discount_percent),

        insurance_percent:
            order.insurance_percent === null
                ? null
                : Number(order.insurance_percent),

        discount_percent:
            order.discount_percent === null
                ? null
                : Number(order.discount_percent),

        discount_amount:
            order.discount_amount === null
                ? null
                : Number(order.discount_amount),

        final_price:
            order.final_price === null
                ? null
                : Number(order.final_price)
    };
};

// Cancel Unpaid Medicine Order
export const cancelMedicineOrder = async (
    patientId,
    medicineId,
    orderTime
) => {

    try {

        const result =
            await medicineOrdersRepository.cancelMedicineOrder(
                patientId,
                medicineId,
                orderTime
            );


        if (result === "PATIENT_NOT_FOUND") {

            throw new AppError(
                "Patient not found",
                404
            );
        }


        if (result === "MEDICINE_NOT_FOUND") {

            throw new AppError(
                "Medicine not found",
                404
            );
        }


        if (result === "ORDER_NOT_FOUND") {

            throw new AppError(
                "Medicine order not found",
                404
            );
        }


        if (result === "ORDER_ALREADY_PAID") {

            throw new AppError(
                "Paid medicine orders cannot be canceled",
                409
            );
        }


        if (result === "CONCURRENT_UPDATE") {

            throw new AppError(
                "Data changed during cancellation. Please refresh and try again",
                409
            );
        }


        if (result !== "CANCELED") {

            throw new AppError(
                "Internal server error",
                500
            );
        }

    } catch (error) {

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid order date or time",
                400
            );
        }


        throw error;
    }
};