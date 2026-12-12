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