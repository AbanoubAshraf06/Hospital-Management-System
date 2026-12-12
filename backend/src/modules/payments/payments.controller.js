import * as paymentsService
    from "./payments.service.js";

// Get All Payments
export const getAllPayments = async (req, res, next) => {

    try {

        const payments =
            await paymentsService.getAllPayments();

        return res.status(200).json({

            message: "Payments retrieved successfully",

            data: payments

        });

    } catch (error) {

        next(error);

    }

};

// Get Patient Payment History
export const getPatientPayments = async (req, res, next) => {

    try {

        const patientId = req.user.user_id ?? req.user.id;

        const payments =
            await paymentsService.getPatientPayments(
                patientId
            );

        return res.status(200).json({

            message: "Payment history retrieved successfully",

            data: payments

        });

    } catch (error) {

        next(error);

    }

};

// Get Patient Payment Summary
export const getPatientPaymentSummary = async (req, res, next) => {

    try {

        const patientId = req.user.user_id ?? req.user.id;

        const summary =
            await paymentsService.getPatientPaymentSummary(
                patientId
            );

        return res.status(200).json({

            message: "Payment summary retrieved successfully",

            data: summary

        });

    } catch (error) {

        next(error);

    }

};