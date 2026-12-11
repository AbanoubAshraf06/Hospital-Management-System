import * as healthPackagesService
    from "./health-packages.service.js";

import { AppError } from "../../middlewares/error.middleware.js";

import { packageIdSchema } from "./health-packages.schema.js";


// Get All Health Packages
export const getAllHealthPackages = async (req, res, next) => {

    try {

        const packages =
            await healthPackagesService.getAllHealthPackages();

        return res.status(200).json({
            message: "Health packages retrieved successfully",
            data: packages
        });

    } catch (error) {

        next(error);
    }
};

// Create Health Package
export const createHealthPackage = async (req, res, next) => {

    try {

        const healthPackage =
            await healthPackagesService.createHealthPackage(
                req.body
            );

        return res.status(201).json({

            message: "Health package created successfully",

            data: healthPackage

        });

    } catch (error) {

        next(error);
    }
};


// Update Health Package Price
export const updateHealthPackage = async (req, res, next) => {

    try {

        const result = packageIdSchema.safeParse(
            req.params.packageId
        );

        if (!result.success) {

            throw new AppError(
                "Invalid package ID",
                400
            );
        }

        await healthPackagesService.updateHealthPackage(
            result.data,
            req.body.price
        );

        return res.status(200).json({

            message: "Health package price updated successfully"

        });

    } catch (error) {

        next(error);
    }
};


// Delete Health Package
export const deleteHealthPackage = async (req, res, next) => {

    try {

        const result = packageIdSchema.safeParse(
            req.params.packageId
        );

        if (!result.success) {

            throw new AppError(
                "Invalid package ID",
                400
            );
        }


        await healthPackagesService.deleteHealthPackage(
            result.data
        );


        return res.status(200).json({

            message: "Health package deleted successfully"

        });

    } catch (error) {

        next(error);
    }
};

