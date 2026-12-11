import * as discountsRepository
    from "./discounts.repository.js";

import { AppError }
    from "../../middlewares/error.middleware.js";

// Get Discount Settings
export const getDiscountSettings = async () => {

    const discounts =
        await discountsRepository.getDiscountSettings();

    return discounts.map(discount => ({

        ...discount,

        percent: Number(discount.percent)

    }));

};


// Update Discount Percentage
export const updateDiscountPercentage = async (type, percent) => {

    const discount =
        await discountsRepository
            .updateDiscountPercentage(type, percent);


    if (!discount) {

        throw new AppError(
            "Discount setting not found",
            404
        );

    }

};



// Get Discount Details
export const getDiscountDetails = async (type) => {

    const discount =
        await discountsRepository.getDiscountDetails(type);


    if (!discount) {

        throw new AppError(
            "Discount setting not found",
            404
        );

    }


    return {

        ...discount,

        percent: Number(discount.percent)

    };

};