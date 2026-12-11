import * as packageOrdersService
    from "./package-orders.service.js";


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