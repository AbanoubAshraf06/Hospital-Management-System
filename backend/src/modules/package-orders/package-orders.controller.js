import * as packageOrdersService
    from "./package-orders.service.js";

import { AppError } from "../../middlewares/error.middleware.js";

import {
    payPackageOrderParamsSchema,
    purchasePackageParamsSchema,
    packageIdSchema,
    orderTimeSchema
} from "./package-orders.schema.js";



// Get All Unpaid Package Orders
export const getUnpaidPackageOrders = async (req, res, next) => {

    try {

        const orders =
            await packageOrdersService.getUnpaidPackageOrders();

        return res.status(200).json({

            message: "Unpaid package orders retrieved successfully",

            data: orders

        });

    } catch (error) {

        next(error);
    }
};


// Pay Package Order
export const payPackageOrder = async (
    req,
    res,
    next
) => {

    try {

        const validation =
            payPackageOrderParamsSchema.safeParse(
                req.params
            );


        if (!validation.success) {

            return res.status(400).json({

                message:
                    "Invalid patient ID, package ID or order time"
            });
        }


        const {
            patientId,
            packageId,
            orderTime
        } = validation.data;


        const data =
            await packageOrdersService.payPackageOrder(

                patientId,

                packageId,

                orderTime,

                req.body.sessions
            );


        return res.status(200).json({

            message:
                "Package order payment recorded successfully",

            data
        });

    } catch (error) {

        next(error);
    }
};

// Purchase Health Package (Patient)
export const purchaseHealthPackage = async (
    req,
    res,
    next
) => {

    try {

        const validation =
            purchasePackageParamsSchema.safeParse(
                req.params
            );


        if (!validation.success) {

            throw new AppError(
                "Invalid package ID",
                400
            );
        }


        const order =
            await packageOrdersService.purchaseHealthPackage(
                req.user.user_id,
                validation.data.packageId
            );


        return res.status(201).json({

            message: "Health package ordered successfully",

            data: order
        });

    } catch (error) {

        next(error);
    }
};

// Get Patient Package Orders
export const getPatientPackageOrders = async (req, res, next) => {

    try {

        const patientId = req.user.user_id ?? req.user.id;

        const orders =
            await packageOrdersService.getPatientPackageOrders(
                patientId
            );

        return res.status(200).json({
            message: "Package orders retrieved successfully",
            data: orders
        });

    } catch (error) {

        next(error);
    }
};

// Cancel Unpaid Package Order
export const cancelPackageOrder = async (req, res, next) => {

    try {

        const packageResult =
            packageIdSchema.safeParse(
                req.params.packageId
            );


        if (!packageResult.success) {

            throw new AppError(
                "Invalid package ID",
                400
            );
        }


        const orderTimeResult =
            orderTimeSchema.safeParse(
                req.params.orderTime
            );


        if (!orderTimeResult.success) {

            throw new AppError(
                "Invalid order time format",
                400
            );
        }


        const patientId = req.user.user_id ?? req.user.id;


        await packageOrdersService.cancelPackageOrder(
            patientId,
            packageResult.data,
            orderTimeResult.data
        );


        return res.status(200).json({
            message: "Package order canceled successfully"
        });

    } catch (error) {

        next(error);
    }
};