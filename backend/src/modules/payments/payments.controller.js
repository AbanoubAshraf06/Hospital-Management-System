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