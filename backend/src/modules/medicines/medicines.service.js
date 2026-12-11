import * as medicinesRepository from "./medicines.repository.js";
import { AppError } from "../../middlewares/error.middleware.js";


// Get All Medicines
export const getAllMedicines = async () => {

    const medicines = await medicinesRepository.getAllMedicines();

    return medicines.map(medicine => ({
        ...medicine,
        price: Number(medicine.price)
    }));
};

// Create Medicine
export const createMedicine = async (data) => {

    try {

        const medicine =
            await medicinesRepository.createMedicine(data);

        return {
            ...medicine,
            price: Number(medicine.price)
        };

    } catch (error) {

        if (
            error.code === "23505" &&
            error.constraint === "medicines_name_key"
        ) {

            throw new AppError(
                "Medicine name already exists",
                409
            );
        }

        throw error;
    }
};

// Update Medicine
export const updateMedicine = async (medicineId, data) => {

    try {

        const updated =
            await medicinesRepository.updateMedicine(
                medicineId,
                data
            );

        if (!updated) {

            throw new AppError(
                "Medicine not found",
                404
            );
        }

    } catch (error) {

        if (
            error.code === "23505" &&
            error.constraint === "medicines_name_key"
        ) {

            throw new AppError(
                "Medicine name already exists",
                409
            );
        }

        throw error;
    }
};

// Get Available Medicines
export const getAvailableMedicines = async (filters = {}) => {

    const medicines =
        await medicinesRepository.getAvailableMedicines(filters);

    return medicines.map(medicine => ({
        ...medicine,
        price: Number(medicine.price)
    }));
};