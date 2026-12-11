import * as discountsService
    from "./discounts.service.js";

import {
    discountParamsSchema
} from "./discounts.schema.js";


// Get Discount Settings
export const getDiscountSettings = async (req, res, next) => {

    try {

        const discounts =
            await discountsService.getDiscountSettings();

        return res.status(200).json({

            message: "Discount settings retrieved successfully",

            data: discounts

        });

    } catch (error) {

        next(error);

    }

};


// Update Discount Percentage
export const updateDiscountPercentage = async (req, res, next) => {

    try {

        const parsed =
            discountParamsSchema.safeParse(req.params);


        if (!parsed.success) {

            return res.status(400).json({

                message: "Invalid discount type"

            });

        }


        const { type } = parsed.data;

        const { percent } = req.body;


        await discountsService.updateDiscountPercentage(
            type,
            percent
        );


        return res.status(200).json({

            message: "Discount percentage updated successfully"

        });


    } catch (error) {

        next(error);

    }

};



// Get Discount Details
export const getDiscountDetails = async (req, res, next) => {

    try {

        const parsed =
            discountParamsSchema.safeParse(req.params);


        if (!parsed.success) {

            return res.status(400).json({

                message: "Invalid discount type"

            });

        }


        const { type } = parsed.data;


        const discount =
            await discountsService.getDiscountDetails(type);


        return res.status(200).json({

            message: "Discount details retrieved successfully",

            data: discount

        });


    } catch (error) {

        next(error);

    }

};