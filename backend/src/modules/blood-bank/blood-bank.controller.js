import * as bloodBankService from "./blood-bank.service.js";

// Get All Blood Bags
export const getAllBloodBags = async (req, res, next) => {

    try {

        const bloodBags = await bloodBankService.getAllBloodBags();

        return res.status(200).json({
            message: "Blood bags retrieved successfully",
            data: bloodBags
        });

    } catch (error) {

        next(error);
    }
};