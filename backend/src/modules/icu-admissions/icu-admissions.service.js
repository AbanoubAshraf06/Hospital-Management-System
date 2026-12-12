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

// Get Nurse Assigned Room ICU Admissions
export const getNurseRoomAdmissions = async (nurseId) => {

    const result =
        await icuAdmissionsRepository.getNurseRoomAdmissions(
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
            admissions: []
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
        admissions: result.data
    };

};

// Discharge Patient from Assigned ICU Room
export const dischargePatientAdmission = async (nurseId, admitId) => {

    const result =
        await icuAdmissionsRepository.dischargePatientAdmission(
            nurseId,
            admitId
        );


    if (result.status === "NURSE_NOT_FOUND") {

        throw new AppError(
            "Nurse not found",
            404
        );
    }


    if (result.status === "NO_ROOM_ASSIGNED") {

        throw new AppError(
            "Nurse is not assigned to an ICU room",
            403
        );
    }


    if (result.status === "ADMISSION_NOT_FOUND") {

        throw new AppError(
            "ICU admission not found",
            404
        );
    }


    if (result.status === "WRONG_ROOM") {

        throw new AppError(
            "You can only discharge patients admitted to your assigned ICU room",
            403
        );
    }


    if (result.status === "ALREADY_DISCHARGED") {

        throw new AppError(
            "Patient is already discharged",
            409
        );
    }


    if (result.status === "MISSING_REQUIRED_RELATIONS") {

        throw new AppError(
            "Cannot discharge an admission missing a valid patient or doctor record",
            409
        );
    }


    if (result.status === "INVALID_BED_OCCUPANCY") {

        throw new AppError(
            "Invalid ICU room bed occupancy state",
            409
        );
    }


    if (result.status === "INVALID_DISCHARGE_TIME") {

        throw new AppError(
            "Discharge time cannot be earlier than admission time",
            409
        );
    }


    if (result.status === "PATIENT_NOT_FOUND") {

        throw new AppError(
            "Patient record not found for billing",
            404
        );
    }


    if (result.status === "CONCURRENT_UPDATE") {

        throw new AppError(
            "Data changed during discharge. Please refresh and try again",
            409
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
        payment: admission.payment
            ? {
                ...admission.payment,
                paid_amount: Number(admission.payment.paid_amount)
            }
            : null
    };
};

// Get All Vital Sign Reading Times for an Admission in Nurse's Assigned ICU Room
export const getNurseAdmissionVitalSigns = async (nurseId, admitId) => {

    const result =
        await icuAdmissionsRepository.getNurseAdmissionVitalSigns(
            nurseId,
            admitId
        );


    if (result.status === "NURSE_NOT_FOUND") {

        throw new AppError(
            "Nurse not found",
            404
        );
    }


    if (result.status === "NO_ROOM_ASSIGNED") {

        throw new AppError(
            "Nurse is not assigned to an ICU room",
            403
        );
    }


    if (result.status === "ADMISSION_NOT_FOUND") {

        throw new AppError(
            "ICU admission not found",
            404
        );
    }


    if (result.status === "WRONG_ROOM") {

        throw new AppError(
            "You can only view vital signs for admissions in your assigned ICU room",
            403
        );
    }


    if (result.status !== "OK") {

        throw new AppError(
            "Internal server error",
            500
        );
    }


    return result.data;
};

// Get Specific Vital Sign Reading Details for an Admission in Nurse's Assigned ICU Room
export const getNurseAdmissionVitalSignDetails = async (
    nurseId,
    admitId,
    readingTime
) => {

    try {

        const result =
            await icuAdmissionsRepository.getNurseAdmissionVitalSignDetails(
                nurseId,
                admitId,
                readingTime
            );


        if (result.status === "NURSE_NOT_FOUND") {

            throw new AppError(
                "Nurse not found",
                404
            );
        }


        if (result.status === "NO_ROOM_ASSIGNED") {

            throw new AppError(
                "Nurse is not assigned to an ICU room",
                403
            );
        }


        if (result.status === "ADMISSION_NOT_FOUND") {

            throw new AppError(
                "ICU admission not found",
                404
            );
        }


        if (result.status === "WRONG_ROOM") {

            throw new AppError(
                "You can only view vital signs for admissions in your assigned ICU room",
                403
            );
        }


        if (result.status === "READING_NOT_FOUND") {

            throw new AppError(
                "Vital sign reading not found",
                404
            );
        }


        if (result.status !== "OK") {

            throw new AppError(
                "Internal server error",
                500
            );
        }


        const reading = result.data;


        return {
            ...reading,

            oxygen_saturation:
                reading.oxygen_saturation === null
                    ? null
                    : Number(reading.oxygen_saturation),

            temperature:
                reading.temperature === null
                    ? null
                    : Number(reading.temperature)
        };

    } catch (error) {

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid reading time",
                400
            );
        }

        throw error;
    }
};

// Record New Vital Sign Reading for an Active Admission in Nurse's Assigned ICU Room
export const createNurseAdmissionVitalSign = async (
    nurseId,
    admitId,
    data
) => {

    const result =
        await icuAdmissionsRepository.createNurseAdmissionVitalSign(
            nurseId,
            admitId,
            data
        );


    if (result.status === "NURSE_NOT_FOUND") {

        throw new AppError(
            "Nurse not found",
            404
        );
    }


    if (result.status === "NO_ROOM_ASSIGNED") {

        throw new AppError(
            "Nurse is not assigned to an ICU room",
            403
        );
    }


    if (result.status === "ADMISSION_NOT_FOUND") {

        throw new AppError(
            "ICU admission not found",
            404
        );
    }


    if (result.status === "WRONG_ROOM") {

        throw new AppError(
            "You can only record vital signs for admissions in your assigned ICU room",
            403
        );
    }


    if (result.status === "ALREADY_DISCHARGED") {

        throw new AppError(
            "Cannot record vital signs for a discharged admission",
            409
        );
    }


    if (result.status === "DUPLICATE_READING_TIME") {

        throw new AppError(
            "A vital sign reading already exists for this timestamp. Please try again",
            409
        );
    }


    if (result.status === "INVALID_VITAL_SIGN_DATA") {

        throw new AppError(
            "Invalid vital sign reading data",
            400
        );
    }


    if (result.status === "CONCURRENT_UPDATE") {

        throw new AppError(
            "Data changed during operation. Please refresh and try again",
            409
        );
    }


    if (result.status !== "CREATED") {

        throw new AppError(
            "Internal server error",
            500
        );
    }


    const reading = result.data;


    return {
        ...reading,

        oxygen_saturation:
            reading.oxygen_saturation === null
                ? null
                : Number(reading.oxygen_saturation),

        temperature:
            reading.temperature === null
                ? null
                : Number(reading.temperature)
    };
};

// Partially Update Nurse's Own Vital Sign Reading for an Active Admission
export const updateNurseAdmissionVitalSign = async (
    nurseId,
    admitId,
    readingTime,
    data
) => {

    const result =
        await icuAdmissionsRepository.updateNurseAdmissionVitalSign(
            nurseId,
            admitId,
            readingTime,
            data
        );


    if (result.status === "NURSE_NOT_FOUND") {

        throw new AppError(
            "Nurse not found",
            404
        );
    }


    if (result.status === "NO_ROOM_ASSIGNED") {

        throw new AppError(
            "Nurse is not assigned to an ICU room",
            403
        );
    }


    if (result.status === "ADMISSION_NOT_FOUND") {

        throw new AppError(
            "ICU admission not found",
            404
        );
    }


    if (result.status === "WRONG_ROOM") {

        throw new AppError(
            "You can only update vital signs for admissions in your assigned ICU room",
            403
        );
    }


    if (result.status === "ALREADY_DISCHARGED") {

        throw new AppError(
            "Cannot update vital signs for a discharged admission",
            409
        );
    }


    if (result.status === "READING_NOT_FOUND") {

        throw new AppError(
            "Vital sign reading not found",
            404
        );
    }


    if (result.status === "NOT_OWN_READING") {

        throw new AppError(
            "You can only update vital sign readings that you recorded",
            403
        );
    }


    if (result.status === "EMPTY_READING") {

        throw new AppError(
            "At least one vital sign measurement must remain recorded",
            400
        );
    }


    if (result.status === "INVALID_READING_TIME") {

        throw new AppError(
            "Invalid reading time",
            400
        );
    }


    if (result.status === "INVALID_VITAL_SIGN_DATA") {

        throw new AppError(
            "Invalid vital sign reading data",
            400
        );
    }


    if (result.status === "CONCURRENT_UPDATE") {

        throw new AppError(
            "Data changed during operation. Please refresh and try again",
            409
        );
    }


    if (result.status !== "UPDATED") {

        throw new AppError(
            "Internal server error",
            500
        );
    }


    const reading = result.data;


    return {
        ...reading,

        oxygen_saturation:
            reading.oxygen_saturation === null
                ? null
                : Number(reading.oxygen_saturation),

        temperature:
            reading.temperature === null
                ? null
                : Number(reading.temperature)
    };
};