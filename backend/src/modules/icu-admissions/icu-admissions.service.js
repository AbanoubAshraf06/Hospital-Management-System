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

// Get Patient ICU Admissions
export const getPatientIcuAdmissions = async (patientId) => {

    const result =
        await icuAdmissionsRepository.getPatientIcuAdmissions(
            patientId
        );


    if (result.status === "PATIENT_NOT_FOUND") {

        throw new AppError(
            "Patient not found",
            404
        );
    }


    if (result.status !== "OK") {

        throw new AppError(
            "Internal server error",
            500
        );
    }


    return result.data.map(admission => ({

        ...admission,

        billable_days: Number(admission.billable_days),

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

    }));
};

// Get Patient ICU Admission Details
export const getPatientIcuAdmissionDetails = async (
    patientId,
    admitId
) => {

    const result =
        await icuAdmissionsRepository
            .getPatientIcuAdmissionDetails(
                patientId,
                admitId
            );


    if (result.status === "PATIENT_NOT_FOUND") {

        throw new AppError(
            "Patient not found",
            404
        );
    }


    if (result.status === "ADMISSION_NOT_FOUND") {

        throw new AppError(
            "ICU admission not found",
            404
        );
    }


    if (result.status !== "OK") {

        throw new AppError(
            "Internal server error",
            500
        );
    }


    const admission = result.data;


    return {

        ...admission,

        billable_days: Number(admission.billable_days),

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
