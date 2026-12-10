import * as insuranceService from "./insurance.service.js";

export const getAllInsurance = async (req, res, next) => {

    try {

        const insurance = await insuranceService.getAllInsurance();

        return res.status(200).json({
            message: "Insurance companies retrieved successfully",
            data: insurance
        });

    } catch (error) {

        next(error);
    }
};