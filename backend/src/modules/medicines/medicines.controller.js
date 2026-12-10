import * as medicinesService from "./medicines.service.js";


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