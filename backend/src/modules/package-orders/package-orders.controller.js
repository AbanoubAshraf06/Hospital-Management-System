import * as packageOrdersService
    from "./package-orders.service.js";

import {
    payPackageOrderParamsSchema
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