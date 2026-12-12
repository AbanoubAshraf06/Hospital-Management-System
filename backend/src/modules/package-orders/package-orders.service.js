import * as packageOrdersRepository
    from "./package-orders.repository.js";

import { AppError } from "../../middlewares/error.middleware.js";


// Get All Unpaid Package Orders
export const getUnpaidPackageOrders = async () => {

    const orders =
        await packageOrdersRepository.getUnpaidPackageOrders();

    return orders.map(order => ({

        ...order,

        price: Number(order.price),

        total_sessions: Number(order.total_sessions),

        reward_discount_percent:
            order.reward_discount_percent === null
                ? null
                : Number(order.reward_discount_percent),

        insurance_percent:
            Number(order.insurance_percent),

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



// Pay Package Order
export const payPackageOrder = async (
    patientId,
    packageId,
    orderTime,
    sessions
) => {

    try {

        const result =
            await packageOrdersRepository.payPackageOrder(
                patientId,
                packageId,
                orderTime,
                sessions
            );


        const errors = {

            PACKAGE_NOT_FOUND: [
                "Health package not found",
                404
            ],

            ORDER_NOT_FOUND: [
                "Package order not found",
                404
            ],

            PATIENT_NOT_FOUND: [
                "Patient not found",
                404
            ],

            DOCTOR_NOT_FOUND: [
                "One or more doctors not found",
                404
            ],

            ALREADY_PAID: [
                "Package order is already paid",
                409
            ],

            EMPTY_PACKAGE: [
                "Health package contains no sessions",
                409
            ],

            INVALID_SESSION_COUNT: [
                "Incorrect number of selected sessions",
                400
            ],

            INVALID_SELECTED_SESSIONS: [
                "One or more selected sessions are invalid",
                400
            ],

            INVALID_SESSION_DEPARTMENT: [
                "Selected session belongs to an invalid department",
                400
            ],

            INVALID_DEPARTMENT_QUANTITY: [
                "Incorrect session quantity for one or more departments",
                400
            ],

            SESSION_NOT_AVAILABLE: [
                "One or more sessions are no longer available",
                409
            ],

            SESSION_ALREADY_STARTED: [
                "One or more selected sessions have already started",
                409
            ],

            SELECTED_SESSIONS_OVERLAP: [
                "Selected sessions overlap",
                409
            ],

            PATIENT_SESSIONS_OVERLAP: [
                "Selected sessions overlap existing patient bookings",
                409
            ],

            DISCOUNT_UNAVAILABLE: [
                "Cannot determine payment discount",
                409
            ],

            CONCURRENT_UPDATE: [
                "Data changed during payment. Please refresh and try again",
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


        if (result.status !== "PAID") {

            throw new AppError(
                "Internal server error",
                500
            );
        }


        return result.data;

    } catch (error) {

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid order or session date or time",
                400
            );
        }


        throw error;
    }
};

// Purchase Health Package (Patient)
export const purchaseHealthPackage = async (
    patientId,
    packageId
) => {

    const result =
        await packageOrdersRepository.purchaseHealthPackage(
            patientId,
            packageId
        );


    const errors = {

        PACKAGE_NOT_FOUND: [
            "Health package not found",
            404
        ],

        PATIENT_NOT_FOUND: [
            "Patient not found",
            404
        ],

        ORDER_NOT_FOUND: [
            "Package order not found",
            404
        ],

        EMPTY_PACKAGE: [
            "Health package contains no sessions",
            409
        ],

        CONCURRENT_ORDER: [
            "Please wait a moment before ordering the same package again",
            409
        ],

        CONCURRENT_UPDATE: [
            "Data changed during package booking. Please refresh and try again",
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

        package_id: order.package_id,

        order_time: order.order_time,

        price: Number(order.price),

        total_sessions: Number(order.total_sessions),

        departments: order.departments,

        is_paid: order.is_paid,

        discount_type: order.discount_type,

        reward_discount_percent:
            order.reward_discount_percent === null
                ? null
                : Number(order.reward_discount_percent),

        insurance_percent:
            Number(order.insurance_percent),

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

// Get Patient Package Orders
export const getPatientPackageOrders = async (patientId) => {

    try {

        const result =
            await packageOrdersRepository.getPatientPackageOrders(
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

            price: order.price === null
                ? null
                : Number(order.price),

            total_sessions: Number(order.total_sessions),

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

// Cancel Unpaid Package Order
export const cancelPackageOrder = async (
    patientId,
    packageId,
    orderTime
) => {

    try {

        const result =
            await packageOrdersRepository.cancelPackageOrder(
                patientId,
                packageId,
                orderTime
            );


        if (result === "PATIENT_NOT_FOUND") {

            throw new AppError(
                "Patient not found",
                404
            );
        }


        if (result === "PACKAGE_NOT_FOUND") {

            throw new AppError(
                "Health package not found",
                404
            );
        }


        if (result === "ORDER_NOT_FOUND") {

            throw new AppError(
                "Package order not found",
                404
            );
        }


        if (result === "ORDER_ALREADY_PAID") {

            throw new AppError(
                "Paid package orders cannot be canceled",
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