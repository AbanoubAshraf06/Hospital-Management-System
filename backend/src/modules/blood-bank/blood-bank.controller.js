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

// Register New Blood Bag
export const createBloodBag = async (req, res, next) => {

    try {

        const bloodBag = await bloodBankService.createBloodBag(
            req.body
        );

        return res.status(201).json({
            message: "Blood bag registered successfully",
            data: bloodBag
        });

    } catch (error) {

        next(error);
    }
};