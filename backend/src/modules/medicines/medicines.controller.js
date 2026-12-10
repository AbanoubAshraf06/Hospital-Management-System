import * as medicinesService from "./medicines.service.js";
import { AppError } from "../../middlewares/error.middleware.js";

import { medicineIdSchema } from "./medicines.schema.js";

// Get All Medicines
export const getAllMedicines = async (req, res, next) => {

    try {

        const medicines = await medicinesService.getAllMedicines();

        return res.status(200).json({
            message: "Medicines retrieved successfully",
            data: medicines
        });

    } catch (error) {

        next(error);
    }
};

// Create Medicine
export const createMedicine = async (req, res, next) => {

    try {

        const medicine =
            await medicinesService.createMedicine(req.body);

        return res.status(201).json({

            message: "Medicine created successfully",

            data: medicine

        });

    } catch (error) {

        next(error);
    }
};

// Update Medicine
export const updateMedicine = async (req, res, next) => {

    try {

        const result = medicineIdSchema.safeParse(
            req.params.medicineId
        );

        if (!result.success) {

            throw new AppError(
                "Invalid medicine ID",
                400
            );
        }

        await medicinesService.updateMedicine(
            result.data,
            req.body
        );

        return res.status(200).json({

            message: "Medicine updated successfully"

        });

    } catch (error) {

        next(error);
    }
};