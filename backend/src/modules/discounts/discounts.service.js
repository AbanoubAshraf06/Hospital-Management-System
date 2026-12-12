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

// Get Patient Applied Discounts
export const getPatientDiscounts = async (patientId) => {

    const result =
        await discountsRepository.getPatientDiscounts(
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


    return result.data.map(discount => ({

        ...discount,

        percent:
            discount.percent === null
                ? null
                : Number(discount.percent)

    }));

};