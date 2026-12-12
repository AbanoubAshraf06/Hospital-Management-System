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



// Get Nurse Blood Requests
export const getNurseBloodRequests = async (nurseId) => {

    const result =
        await bloodRequestsRepository.getNurseBloodRequests(
            nurseId
        );


    if (result.status === "NURSE_NOT_FOUND") {

        throw new AppError(
            "Nurse not found",
            404
        );
    }


    if (result.status === "NO_ROOM_ASSIGNED") {

        return {
            assigned: false,
            requests: []
        };
    }


    if (result.status !== "OK") {

        throw new AppError(
            "Internal server error",
            500
        );
    }


    return {
        assigned: true,
        requests: result.data
    };

};



// Fulfill Blood Request
export const fulfillNurseBloodRequest = async (
    nurseId,
    requestId,
    data
) => {

    try {

        const result =
            await bloodRequestsRepository
                .fulfillNurseBloodRequest(
                    nurseId,
                    requestId,
                    data.bag_ids
                );


        const errors = {

            NURSE_NOT_FOUND: [
                "Nurse not found",
                404
            ],

            NO_ROOM_ASSIGNED: [
                "Nurse is not assigned to an ICU room",
                403
            ],

            REQUEST_NOT_FOUND: [
                "Blood request not found",
                404
            ],

            ALREADY_DISCHARGED: [
                "Cannot fulfill a blood request for a discharged admission",
                409
            ],

            ALREADY_FULFILLED: [
                "Blood request is already fulfilled",
                409
            ],

            REQUEST_CANCELLED: [
                "Blood request is cancelled",
                409
            ],

            QUANTITY_EXCEEDED: [
                "Selected blood bags exceed the remaining requested quantity",
                409
            ],

            BAG_NOT_FOUND: [
                "One or more blood bags were not found",
                404
            ],

            BAG_ALREADY_USED: [
                "One or more blood bags are already used",
                409
            ],

            BLOOD_TYPE_MISMATCH: [
                "Selected blood bags do not match the requested blood type",
                400
            ]

        };


        if (errors[result.status]) {

            const [message, statusCode] =
                errors[result.status];

            throw new AppError(
                message,
                statusCode
            );

        }


        if (result.status !== "OK") {

            throw new AppError(
                "Internal server error",
                500
            );

        }


        return result.data;


    } catch (error) {


        // Concurrent database operations
        if (
            error.code === "40001" ||
            error.code === "40P01"
        ) {

            throw new AppError(
                "Data changed during operation. Please refresh and try again",
                409
            );

        }


        // Blood bag already allocated
        if (
            error.code === "23505" &&
            error.constraint === "blood_requirement_pkey"
        ) {

            throw new AppError(
                "One or more blood bags are already used",
                409
            );

        }


        // Blood allocation trigger
        if (
            error.code === "P0001" &&
            error.message === "Blood bag is not available"
        ) {

            throw new AppError(
                "One or more blood bags are not available",
                409
            );

        }


        throw error;

    }

};


// Cancel Doctor Blood Request
export const cancelDoctorBloodRequest = async (
    doctorId,
    requestId
) => {

    try {

        const result =
            await bloodRequestsRepository
                .cancelDoctorBloodRequest(
                    doctorId,
                    requestId
                );


        const errors = {

            REQUEST_NOT_FOUND: [
                "Blood request not found",
                404
            ],

            ALREADY_DISCHARGED: [
                "Cannot cancel a blood request for a discharged admission",
                409
            ],

            ALREADY_FULFILLED: [
                "Blood request is already fulfilled",
                409
            ],

            ALREADY_CANCELLED: [
                "Blood request is already cancelled",
                409
            ]

        };


        if (errors[result.status]) {

            const [message, statusCode] =
                errors[result.status];

            throw new AppError(
                message,
                statusCode
            );

        }


        if (result.status !== "OK") {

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