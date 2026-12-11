import * as insuranceService from "./insurance.service.js";

import { AppError } from "../../middlewares/error.middleware.js";

import { insuranceIdSchema } from "./insurance.schema.js";

// Get All Insurance Companies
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


// Create Insurance Company
export const createInsurance = async (req, res, next) => {

    try {

        const company =
            await insuranceService.createInsurance(req.body);

        return res.status(201).json({

            message: "Insurance company created successfully",

            data: company

        });

    } catch (error) {

        next(error);
    }
};


// Update Insurance Company
export const updateInsurance = async (req, res, next) => {

    try {

        const result = insuranceIdSchema.safeParse(
            req.params.insuranceId
        );

        if (!result.success) {

            throw new AppError(
                "Invalid insurance ID",
                400
            );
        }

        await insuranceService.updateInsurance(
            result.data,
            req.body
        );

        return res.status(200).json({

            message: "Insurance company updated successfully"

        });

    } catch (error) {

        next(error);
    }
};


// Delete Insurance Company
export const deleteInsurance = async (req, res, next) => {

    try {

        const result = insuranceIdSchema.safeParse(
            req.params.insuranceId
        );

        if (!result.success) {

            throw new AppError(
                "Invalid insurance ID",
                400
            );
        }

        await insuranceService.deleteInsurance(
            result.data
        );

        return res.status(200).json({

            message: "Insurance company deleted successfully"

        });

    } catch (error) {

        next(error);
    }
};