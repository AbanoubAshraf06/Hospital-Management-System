import * as bloodRequestsRepository
    from "./blood-requests.repository.js";

import { AppError }
    from "../../middlewares/error.middleware.js";


export const createDoctorBloodRequest = async (
    doctorId,
    admitId,
    data
) => {

    try {

        const result =
            await bloodRequestsRepository
                .createDoctorBloodRequest(
                    doctorId,
                    admitId,
                    data
                );


        if (result.status === "ADMISSION_NOT_FOUND") {

            throw new AppError(
                "ICU admission not found",
                404
            );

        }


        if (result.status === "ALREADY_DISCHARGED") {

            throw new AppError(
                "Cannot request blood for a discharged admission",
                409
            );

        }


        if (result.status !== "CREATED") {

            throw new AppError(
                "Internal server error",
                500
            );

        }


        return result.data;


    } catch (error) {

        if (
            error.code === "40001" ||
            error.code === "40P01"
        ) {

            throw new AppError(
                "Data changed during operation. Please refresh and try again",
                409
            );

        }

        throw error;

    }

};