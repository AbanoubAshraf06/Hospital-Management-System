import * as insuranceRepository from "./insurance.repository.js";
import { AppError } from "../../middlewares/error.middleware.js";

// Get All Insurance Companies
export const getAllInsurance = async () => {

    const insurance = await insuranceRepository.getAllInsurance();

    return insurance.map(company => ({
        ...company,
        coverage_percent: Number(company.coverage_percent)
    }));
};

// Create Insurance Company
export const createInsurance = async (data) => {

    try {

        const company =
            await insuranceRepository.createInsurance(data);

        return {
            ...company,
            coverage_percent: Number(company.coverage_percent)
        };

    } catch (error) {

        if (
            error.code === "23505" &&
            error.constraint === "insurance_company_email_key"
        ) {

            throw new AppError(
                "Company email already exists",
                409
            );
        }

        throw error;
    }
};


// Update Insurance Company
export const updateInsurance = async (insuranceId, data) => {

    try {

        const updated =
            await insuranceRepository.updateInsurance(
                insuranceId,
                data
            );

        if (!updated) {

            throw new AppError(
                "Insurance company not found",
                404
            );
        }

    } catch (error) {

        if (
            error.code === "23505" &&
            error.constraint === "insurance_company_email_key"
        ) {

            throw new AppError(
                "Company email already exists",
                409
            );
        }

        throw error;
    }
};


// Delete Insurance Company
export const deleteInsurance = async (insuranceId) => {

    const deleted =
        await insuranceRepository.deleteInsurance(
            insuranceId
        );

    if (!deleted) {

        throw new AppError(
            "Insurance company not found",
            404
        );
    }
};