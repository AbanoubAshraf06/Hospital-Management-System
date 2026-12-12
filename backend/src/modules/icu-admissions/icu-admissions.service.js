import * as icuAdmissionsRepository
    from "./icu-admissions.repository.js";

import { AppError }
    from "../../middlewares/error.middleware.js";
    

// Get All ICU Admissions
export const getAllIcuAdmissions = async () => {

    return await
        icuAdmissionsRepository.getAllIcuAdmissions();

};


// Get ICU Admission Details
export const getIcuAdmissionDetails = async (admitId) => {

    const admission =
        await icuAdmissionsRepository
            .getIcuAdmissionDetails(admitId);


    if (!admission) {

        throw new AppError(
            "ICU admission not found",
            404
        );

    }


    return {

        ...admission,


        current_price_per_day:
            admission.current_price_per_day === null
                ? null
                : Number(admission.current_price_per_day),


        estimated_cost:
            admission.estimated_cost === null
                ? null
                : Number(admission.estimated_cost),


        reward_discount_percent:
            admission.reward_discount_percent === null
                ? null
                : Number(admission.reward_discount_percent),


        insurance_percent:
            admission.insurance_percent === null
                ? null
                : Number(admission.insurance_percent),


        discount_percent:
            admission.discount_percent === null
                ? null
                : Number(admission.discount_percent),


        discount_amount:
            admission.discount_amount === null
                ? null
                : Number(admission.discount_amount),


        final_price:
            admission.final_price === null
                ? null
                : Number(admission.final_price)

    };

};




// Admit Patient to ICU Room
export const createDoctorICUAdmission = async (
    doctorId,
    startTime,
    data
) => {

    try {

        const result =
            await icuAdmissionsRepository
                .createDoctorICUAdmission(
                    doctorId,
                    startTime,
                    data
                );


        if (result.status === "BOOKING_NOT_FOUND") {

            throw new AppError(
                "Booked session not found",
                404
            );

        }


        if (result.status === "PATIENT_NOT_FOUND") {

            throw new AppError(
                "Patient not found",
                404
            );

        }


        if (result.status === "ALREADY_ADMITTED") {

            throw new AppError(
                "Patient already has an active ICU admission",
                409
            );

        }


        if (result.status === "ROOM_NOT_FOUND") {

            throw new AppError(
                "ICU room not found",
                404
            );

        }


        if (result.status === "ROOM_FULL") {

            throw new AppError(
                "No available beds in this ICU room",
                409
            );

        }


        if (result.status !== "CREATED") {

            throw new AppError(
                "Internal server error",
                500
            );

        }


        return {

            ...result.data,

            price_per_day:
                Number(result.data.price_per_day)

        };


    } catch (error) {


        // Invalid timestamp

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session start time",
                400
            );

        }


        // Unique active admission index

        if (

            error.code === "23505" &&

            error.constraint === "idx_active_icu_patient"

        ) {

            throw new AppError(
                "Patient already has an active ICU admission",
                409
            );

        }


        // ICU occupancy trigger

        if (

            error.code === "P0001" &&

            error.message ===
                "No available beds in this ICU room"

        ) {

            throw new AppError(
                "No available beds in this ICU room",
                409
            );

        }


        // Concurrent database operation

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





// Get Doctor Supervised ICU Admissions
export const getDoctorICUAdmissions = async (doctorId) => {

    const admissions =
        await icuAdmissionsRepository
            .getDoctorICUAdmissions(doctorId);


    return admissions;

};



// Get Doctor ICU Admission Details
export const getDoctorICUAdmissionDetails = async (
    doctorId,
    admitId
) => {

    const admission =
        await icuAdmissionsRepository
            .getDoctorICUAdmissionDetails(
                doctorId,
                admitId
            );


    if (!admission) {

        throw new AppError(
            "ICU admission not found",
            404
        );

    }


    return admission;

};



// Update Doctor ICU Admission Severity
export const updateDoctorICUAdmissionSeverity = async (
    doctorId,
    admitId,
    severityLevel
) => {

    try {

        const result =
            await icuAdmissionsRepository
                .updateDoctorICUAdmissionSeverity(
                    doctorId,
                    admitId,
                    severityLevel
                );


        if (result.status === "ADMISSION_NOT_FOUND") {

            throw new AppError(
                "ICU admission not found",
                404
            );

        }


        if (result.status === "ALREADY_DISCHARGED") {

            throw new AppError(
                "Cannot update severity of a discharged admission",
                409
            );

        }


        if (result.status !== "UPDATED") {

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