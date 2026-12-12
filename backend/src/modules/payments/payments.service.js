import * as paymentsRepository
    from "./payments.repository.js";

import { AppError }
    from "../../middlewares/error.middleware.js";

// Get All Payments
export const getAllPayments = async () => {

    const payments =
        await paymentsRepository.getAllPayments();

    return payments.map(payment => ({

        ...payment,

        paid_amount: Number(payment.paid_amount)

    }));

};

// Get Patient Payment History
export const getPatientPayments = async (patientId) => {

    const result =
        await paymentsRepository.getPatientPayments(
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


    return result.data.map(payment => ({

        ...payment,

        paid_amount: Number(payment.paid_amount)

    }));

};

// Get Patient Payment Summary
export const getPatientPaymentSummary = async (patientId) => {

    const result =
        await paymentsRepository.getPatientPaymentSummary(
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


    const summary = result.data;


    return {

        total_fees: Number(summary.total_fees),

        total_paid: Number(summary.total_paid),

        unpaid_fees: Number(summary.unpaid_fees),

        payment_count: Number(summary.payment_count),

        unpaid_breakdown: {

            sessions: {
                count: Number(summary.unpaid_sessions_count),
                amount: Number(summary.unpaid_sessions_amount)
            },

            medicine_orders: {
                count: Number(summary.unpaid_medicines_count),
                amount: Number(summary.unpaid_medicines_amount)
            },

            package_orders: {
                count: Number(summary.unpaid_packages_count),
                amount: Number(summary.unpaid_packages_amount)
            },

            icu_admissions: {
                count: Number(summary.active_icu_count),
                amount: Number(summary.active_icu_amount)
            }
        }

    };

};