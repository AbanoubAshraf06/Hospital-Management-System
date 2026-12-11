import * as healthPackagesRepository
    from "./health-packages.repository.js";

import { AppError } from "../../middlewares/error.middleware.js";

// Get All Health Packages
export const getAllHealthPackages = async () => {

    const packages =
        await healthPackagesRepository.getAllHealthPackages();

    return packages.map(pkg => ({
        ...pkg,
        price: Number(pkg.price),
        total_sessions: Number(pkg.total_sessions)
    }));
};

// Create Health Package
export const createHealthPackage = async (data) => {

    const result =
        await healthPackagesRepository.createHealthPackage(data);

    switch (result.status) {

        case "DEPARTMENT_NOT_FOUND":

            throw new AppError(
                "One or more departments not found",
                404
            );

        case "CREATED":

            return result.data;

        default:

            throw new AppError(
                "Internal server error",
                500
            );
    }
};


// Update Health Package Price
export const updateHealthPackage = async (packageId, price) => {

    const updated =
        await healthPackagesRepository.updateHealthPackage(
            packageId,
            price
        );

    if (!updated) {

        throw new AppError(
            "Health package not found",
            404
        );
    }
};


// Delete Health Package
export const deleteHealthPackage = async (packageId) => {

    const result =
        await healthPackagesRepository.deleteHealthPackage(
            packageId
        );

    switch (result.status) {

        case "PACKAGE_NOT_FOUND":

            throw new AppError(
                "Health package not found",
                404
            );


        case "PACKAGE_HAS_ORDERS":

             throw new AppError(
                 "Health package cannot be deleted while it has unpaid orders",
                 409
             );


        case "DELETED":

            return;


        default:

            throw new AppError(
                "Internal server error",
                500
            );
    }
};