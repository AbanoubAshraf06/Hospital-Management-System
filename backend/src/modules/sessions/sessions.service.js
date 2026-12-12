import * as sessionsRepository from "./sessions.repository.js";
import { AppError } from "../../middlewares/error.middleware.js";

// Get All Sessions
export const getAllSessions = async () => {

    const sessions =
        await sessionsRepository.getAllSessions();

    return sessions.map(session => ({

        ...session,

        price: session.price === null
            ? null
            : Number(session.price),

        reward_discount_percent:
            session.reward_discount_percent === null
                ? null
                : Number(session.reward_discount_percent),

        insurance_percent:
            session.insurance_percent === null
                ? null
                : Number(session.insurance_percent),

        discount_percent:
            session.discount_percent === null
                ? null
                : Number(session.discount_percent),

        discount_amount:
            session.discount_amount === null
                ? null
                : Number(session.discount_amount),

        final_price:
            session.final_price === null
                ? null
                : Number(session.final_price)

    }));
};

// Create Session
export const createSession = async (data) => {

    try {

        const result =
            await sessionsRepository.createSession(data);


        if (result === "DOCTOR_NOT_FOUND") {

            throw new AppError(
                "Doctor not found",
                404
            );
        }


        if (result === "NO_DEPARTMENT") {

            throw new AppError(
                "Doctor must be assigned to a department",
                409
            );
        }


        if (result === "NO_CLINIC") {

            throw new AppError(
                "Doctor must be assigned to a clinic",
                409
            );
        }


        if (result === "INVALID_DURATION") {

            throw new AppError(
                "End time must be after start time",
                400
            );
        }


        if (result === "START_TIME_IN_PAST") {

            throw new AppError(
                "Start time must be in the future",
                400
            );
        }


        if (result === "SESSION_OVERLAP") {

            throw new AppError(
                "Session overlaps with another session for this doctor",
                409
            );
        }

    } catch (error) {

        if (
            error.code === "23505" &&
            error.constraint === "dr_session_pkey"
        ) {

            throw new AppError(
                "Session overlaps with another session for this doctor",
                409
            );
        }


        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session date or time",
                400
            );
        }


        throw error;
    }
};


// Update Session
export const updateSession = async (
    doctorId,
    oldStartTime,
    data
) => {

    try {

        const result =
            await sessionsRepository.updateSession(
                doctorId,
                oldStartTime,
                data
            );


        if (result === "DOCTOR_NOT_FOUND") {

            throw new AppError(
                "Doctor not found",
                404
            );
        }


        if (result === "SESSION_NOT_FOUND") {

            throw new AppError(
                "Session not found",
                404
            );
        }


        if (result === "SESSION_BOOKED") {

            throw new AppError(
                "Booked sessions cannot be updated",
                409
            );
        }


        if (result === "SESSION_ALREADY_STARTED") {

            throw new AppError(
                "Sessions that have already started cannot be updated",
                409
            );
        }


        if (result === "SESSION_HAS_PRESCRIPTION") {

            throw new AppError(
                "Session linked to a prescription cannot be updated",
                409
            );
        }


        if (result === "NO_DEPARTMENT") {

            throw new AppError(
                "Doctor must be assigned to a department",
                409
            );
        }


        if (result === "NO_CLINIC") {

            throw new AppError(
                "Doctor must be assigned to a clinic",
                409
            );
        }


        if (result === "INVALID_DURATION") {

            throw new AppError(
                "End time must be after start time",
                400
            );
        }


        if (result === "START_TIME_IN_PAST") {

            throw new AppError(
                "Start time must be in the future",
                400
            );
        }


        if (result === "SESSION_OVERLAP") {

            throw new AppError(
                "Session overlaps with another session for this doctor",
                409
            );
        }

    } catch (error) {

        if (
            error.code === "23505" &&
            error.constraint === "dr_session_pkey"
        ) {

            throw new AppError(
                "Session overlaps with another session for this doctor",
                409
            );
        }


        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session date or time",
                400
            );
        }


        throw error;
    }
};


// Delete Session
export const deleteSession = async (
    doctorId,
    startTime
) => {

    try {

        const result =
            await sessionsRepository.deleteSession(
                doctorId,
                startTime
            );


        if (result === "DOCTOR_NOT_FOUND") {

            throw new AppError(
                "Doctor not found",
                404
            );
        }


        if (result === "SESSION_NOT_FOUND") {

            throw new AppError(
                "Session not found",
                404
            );
        }


        if (result === "SESSION_BOOKED") {

            throw new AppError(
                "Booked sessions cannot be deleted",
                409
            );
        }


        if (result === "SESSION_HAS_PRESCRIPTION") {

            throw new AppError(
                "Session linked to a prescription cannot be deleted",
                409
            );
        }

    } catch (error) {

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session date or time",
                400
            );
        }


        throw error;
    }
};


// Pay Session
export const paySession = async (
    doctorId,
    startTime
) => {

    try {

        const result =
            await sessionsRepository.paySession(
                doctorId,
                startTime
            );


        if (result.status === "DOCTOR_NOT_FOUND") {

            throw new AppError(
                "Doctor not found",
                404
            );
        }


        if (result.status === "SESSION_NOT_FOUND") {

            throw new AppError(
                "Session not found",
                404
            );
        }


        if (result.status === "SESSION_NOT_BOOKED") {

            throw new AppError(
                "Session is not booked",
                409
            );
        }


        if (result.status === "BOOKING_NOT_FOUND") {

            throw new AppError(
                "Session booking not found",
                409
            );
        }


        if (result.status === "ALREADY_PAID") {

            throw new AppError(
                "Session is already paid",
                409
            );
        }


        if (result.status === "NO_DEPARTMENT") {

            throw new AppError(
                "Cannot determine session price",
                409
            );
        }


        if (result.status === "PATIENT_NOT_FOUND") {

            throw new AppError(
                "Patient not found",
                404
            );
        }


        if (result.status === "DISCOUNT_UNAVAILABLE") {

            throw new AppError(
                "Cannot determine payment discount",
                409
            );
        }


        if (result.status !== "PAID") {

            throw new AppError(
                "Internal server error",
                500
            );
        }


        return result.data;

    } catch (error) {

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session date or time",
                400
            );
        }


        throw error;
    }
};

// Get Available Sessions for Patient
export const getAvailableSessions = async (patientId) => {

    try {

        const result =
            await sessionsRepository.getAvailableSessions(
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


        return result.data.map(session => ({

            ...session,

            price: session.price === null
                ? null
                : Number(session.price),

            reward_discount_percent:
                session.reward_discount_percent === null
                    ? null
                    : Number(session.reward_discount_percent),

            insurance_percent:
                session.insurance_percent === null
                    ? null
                    : Number(session.insurance_percent),

            discount_percent:
                session.discount_percent === null
                    ? null
                    : Number(session.discount_percent),

            discount_amount:
                session.discount_amount === null
                    ? null
                    : Number(session.discount_amount),

            final_price:
                session.final_price === null
                    ? null
                    : Number(session.final_price)

        }));

    } catch (error) {

        throw error;
    }
};

// Get Patient Booked Sessions
export const getPatientSessions = async (patientId) => {

    try {

        const result =
            await sessionsRepository.getPatientSessions(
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


        return result.data.map(session => ({

            ...session,

            price: session.price === null
                ? null
                : Number(session.price),

            reward_discount_percent:
                session.reward_discount_percent === null
                    ? null
                    : Number(session.reward_discount_percent),

            insurance_percent:
                session.insurance_percent === null
                    ? null
                    : Number(session.insurance_percent),

            discount_percent:
                session.discount_percent === null
                    ? null
                    : Number(session.discount_percent),

            discount_amount:
                session.discount_amount === null
                    ? null
                    : Number(session.discount_amount),

            final_price:
                session.final_price === null
                    ? null
                    : Number(session.final_price)

        }));

    } catch (error) {

        throw error;
    }
};

// Book Normal Session
export const bookSession = async (
    patientId,
    doctorId,
    startTime
) => {

    try {

        const result =
            await sessionsRepository.bookSession(
                patientId,
                doctorId,
                startTime
            );


        if (result.status === "DOCTOR_NOT_FOUND") {

            throw new AppError(
                "Doctor not found",
                404
            );
        }


        if (result.status === "NO_DEPARTMENT") {

            throw new AppError(
                "Doctor must be assigned to a department",
                409
            );
        }


        if (result.status === "NO_CLINIC") {

            throw new AppError(
                "Doctor must be assigned to a clinic",
                409
            );
        }


        if (result.status === "SESSION_NOT_FOUND") {

            throw new AppError(
                "Session not found",
                404
            );
        }


        if (result.status === "SESSION_ALREADY_BOOKED") {

            throw new AppError(
                "Session is already booked",
                409
            );
        }


        if (result.status === "SESSION_ALREADY_STARTED") {

            throw new AppError(
                "Sessions that have already started cannot be booked",
                409
            );
        }


        if (result.status === "PATIENT_NOT_FOUND") {

            throw new AppError(
                "Patient not found",
                404
            );
        }


        if (result.status === "PATIENT_SESSION_OVERLAP") {

            throw new AppError(
                "You already have a booked session that overlaps with this time",
                409
            );
        }


        if (result.status !== "BOOKED") {

            throw new AppError(
                "Internal server error",
                500
            );
        }


        const booking = result.data;

        return {
            ...booking,

            price: booking.price === null
                ? null
                : Number(booking.price)
        };

    } catch (error) {

        if (error.code === "23505") {

            throw new AppError(
                "Session is already booked",
                409
            );
        }


        if (
            error.code === "P0001" &&
            error.message === "Session is not available"
        ) {

            throw new AppError(
                "Session is not available",
                409
            );
        }


        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session date or time",
                400
            );
        }


        throw error;
    }
};

// Cancel Session Booking
export const cancelSessionBooking = async (
    patientId,
    doctorId,
    startTime
) => {

    try {

        const result =
            await sessionsRepository.cancelSessionBooking(
                patientId,
                doctorId,
                startTime
            );


        if (result === "DOCTOR_NOT_FOUND") {

            throw new AppError(
                "Doctor not found",
                404
            );
        }


        if (result === "SESSION_NOT_FOUND") {

            throw new AppError(
                "Session not found",
                404
            );
        }


        if (result === "BOOKING_NOT_FOUND") {

            throw new AppError(
                "Session booking not found",
                404
            );
        }


        if (result === "PATIENT_NOT_FOUND") {

            throw new AppError(
                "Patient not found",
                404
            );
        }


        if (result === "NOT_BOOKING_OWNER") {

            throw new AppError(
                "You can only cancel your own session bookings",
                403
            );
        }


        if (result === "SESSION_ALREADY_STARTED") {

            throw new AppError(
                "Sessions that have already started cannot be canceled",
                409
            );
        }


        if (result === "SESSION_ALREADY_PAID") {

            throw new AppError(
                "Paid sessions cannot be canceled",
                409
            );
        }


        if (result === "SESSION_HAS_PRESCRIPTION") {

            throw new AppError(
                "Session linked to a prescription cannot be canceled",
                409
            );
        }


        if (result !== "CANCELED") {

            throw new AppError(
                "Internal server error",
                500
            );
        }

    } catch (error) {

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session date or time",
                400
            );
        }


        throw error;
    }
};

// Get Session Feedback
export const getSessionFeedback = async (
    patientId,
    doctorId,
    startTime
) => {

    try {

        const result =
            await sessionsRepository.getSessionFeedback(
                patientId,
                doctorId,
                startTime
            );


        if (result.status === "PATIENT_NOT_FOUND") {

            throw new AppError(
                "Patient not found",
                404
            );
        }


        if (result.status === "DOCTOR_NOT_FOUND") {

            throw new AppError(
                "Doctor not found",
                404
            );
        }


        if (result.status === "SESSION_NOT_FOUND") {

            throw new AppError(
                "Session not found",
                404
            );
        }


        if (result.status === "BOOKING_NOT_FOUND") {

            throw new AppError(
                "Session booking not found",
                404
            );
        }


        if (result.status === "NOT_BOOKING_OWNER") {

            throw new AppError(
                "You can only view feedback for your own session bookings",
                403
            );
        }


        if (result.status !== "OK") {

            throw new AppError(
                "Internal server error",
                500
            );
        }


        const feedback = result.data;

        return {
            ...feedback,

            rate: feedback.rate === null
                ? null
                : Number(feedback.rate)
        };

    } catch (error) {

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session date or time",
                400
            );
        }


        throw error;
    }
};

// Add Session Feedback
export const addSessionFeedback = async (
    patientId,
    doctorId,
    startTime,
    rate,
    comment
) => {

    try {

        const result =
            await sessionsRepository.addSessionFeedback(
                patientId,
                doctorId,
                startTime,
                rate,
                comment
            );


        if (result.status === "DOCTOR_NOT_FOUND") {

            throw new AppError(
                "Doctor not found",
                404
            );
        }


        if (result.status === "SESSION_NOT_FOUND") {

            throw new AppError(
                "Session not found",
                404
            );
        }


        if (result.status === "BOOKING_NOT_FOUND") {

            throw new AppError(
                "Session booking not found",
                404
            );
        }


        if (result.status === "PATIENT_NOT_FOUND") {

            throw new AppError(
                "Patient not found",
                404
            );
        }


        if (result.status === "NOT_BOOKING_OWNER") {

            throw new AppError(
                "You can only add feedback to your own session bookings",
                403
            );
        }


        if (result.status === "SESSION_NOT_COMPLETED") {

            throw new AppError(
                "Feedback can only be added after the session has ended",
                409
            );
        }


        if (result.status === "FEEDBACK_ALREADY_EXISTS") {

            throw new AppError(
                "Feedback has already been submitted for this session",
                409
            );
        }


        if (result.status !== "CREATED") {

            throw new AppError(
                "Internal server error",
                500
            );
        }


        const feedback = result.data;

        return {
            ...feedback,

            rate: feedback.rate === null
                ? null
                : Number(feedback.rate)
        };

    } catch (error) {

        if (error.code === "23514") {

            throw new AppError(
                "Rate must be between 1 and 5",
                400
            );
        }


        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session date or time",
                400
            );
        }


        throw error;
    }
};

// Update Session Feedback
export const updateSessionFeedback = async (
    patientId,
    doctorId,
    startTime,
    rate,
    comment
) => {

    try {

        const result =
            await sessionsRepository.updateSessionFeedback(
                patientId,
                doctorId,
                startTime,
                rate,
                comment
            );


        if (result.status === "DOCTOR_NOT_FOUND") {

            throw new AppError(
                "Doctor not found",
                404
            );
        }


        if (result.status === "SESSION_NOT_FOUND") {

            throw new AppError(
                "Session not found",
                404
            );
        }


        if (result.status === "BOOKING_NOT_FOUND") {

            throw new AppError(
                "Session booking not found",
                404
            );
        }


        if (result.status === "PATIENT_NOT_FOUND") {

            throw new AppError(
                "Patient not found",
                404
            );
        }


        if (result.status === "NOT_BOOKING_OWNER") {

            throw new AppError(
                "You can only update feedback for your own session bookings",
                403
            );
        }


        if (result.status === "SESSION_NOT_COMPLETED") {

            throw new AppError(
                "Feedback can only be updated after the session has ended",
                409
            );
        }


        if (result.status === "FEEDBACK_NOT_FOUND") {

            throw new AppError(
                "Feedback not found for this session",
                404
            );
        }


        if (result.status !== "UPDATED") {

            throw new AppError(
                "Internal server error",
                500
            );
        }


        const feedback = result.data;

        return {
            ...feedback,

            rate: feedback.rate === null
                ? null
                : Number(feedback.rate)
        };

    } catch (error) {

        if (error.code === "23514") {

            throw new AppError(
                "Rate must be between 1 and 5",
                400
            );
        }


        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session date or time",
                400
            );
        }


        throw error;
    }
};

// Delete Session Feedback
export const deleteSessionFeedback = async (
    patientId,
    doctorId,
    startTime
) => {

    try {

        const result =
            await sessionsRepository.deleteSessionFeedback(
                patientId,
                doctorId,
                startTime
            );


        if (result.status === "DOCTOR_NOT_FOUND") {

            throw new AppError(
                "Doctor not found",
                404
            );
        }


        if (result.status === "SESSION_NOT_FOUND") {

            throw new AppError(
                "Session not found",
                404
            );
        }


        if (result.status === "BOOKING_NOT_FOUND") {

            throw new AppError(
                "Session booking not found",
                404
            );
        }


        if (result.status === "PATIENT_NOT_FOUND") {

            throw new AppError(
                "Patient not found",
                404
            );
        }


        if (result.status === "NOT_BOOKING_OWNER") {

            throw new AppError(
                "You can only delete feedback for your own session bookings",
                403
            );
        }


        if (result.status === "FEEDBACK_NOT_FOUND") {

            throw new AppError(
                "Feedback not found for this session",
                404
            );
        }


        if (result.status !== "DELETED") {

            throw new AppError(
                "Internal server error",
                500
            );
        }

    } catch (error) {

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session date or time",
                400
            );
        }


        throw error;
    }
};

// View Session Prescription
export const getSessionPrescription = async (
    patientId,
    doctorId,
    startTime
) => {

    try {

        const result =
            await sessionsRepository.getSessionPrescription(
                patientId,
                doctorId,
                startTime
            );


        if (result.status === "DOCTOR_NOT_FOUND") {

            throw new AppError(
                "Doctor not found",
                404
            );
        }


        if (result.status === "SESSION_NOT_FOUND") {

            throw new AppError(
                "Session not found",
                404
            );
        }


        if (result.status === "BOOKING_NOT_FOUND") {

            throw new AppError(
                "Session booking not found",
                404
            );
        }


        if (result.status === "PATIENT_NOT_FOUND") {

            throw new AppError(
                "Patient not found",
                404
            );
        }


        if (result.status === "NOT_BOOKING_OWNER") {

            throw new AppError(
                "You can only view prescriptions for your own session bookings",
                403
            );
        }


        if (result.status === "PRESCRIPTION_NOT_FOUND") {

            throw new AppError(
                "Prescription not found for this session",
                404
            );
        }


        if (result.status !== "FOUND") {

            throw new AppError(
                "Internal server error",
                500
            );
        }


        const prescription = result.data;

        return {
            ...prescription,

            medicines: prescription.medicines.map((medicine) => ({
                ...medicine,
                price: Number(medicine.price)
            }))
        };

    } catch (error) {

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session date or time",
                400
            );
        }


        throw error;
    }
};



// Get Doctor's Own Sessions
export const getDoctorSessions = async (doctorId) => {

    return await
        sessionsRepository.getDoctorSessions(doctorId);

};



// Get Booked Patient Medical Record
export const getSessionPatientMedicalRecord = async (
    doctorId,
    startTime
) => {

    try {

        const medicalRecord =
            await sessionsRepository
                .getSessionPatientMedicalRecord(
                    doctorId,
                    startTime
                );


        if (!medicalRecord) {

            throw new AppError(
                "Booked session not found",
                404
            );

        }


        return medicalRecord;


    } catch (error) {

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session start time",
                400
            );

        }

        throw error;

    }

};




// Get Doctor Session Feedback
export const getDoctorSessionFeedback = async (
    doctorId,
    startTime
) => {

    try {

        const feedback =
            await sessionsRepository
                .getDoctorSessionFeedback(
                    doctorId,
                    startTime
                );


        if (!feedback) {

            throw new AppError(
                "Booked session not found",
                404
            );

        }


        // No feedback submitted

        if (
            feedback.rate === null &&
            feedback.comment === null
        ) {

            return null;

        }


        return feedback;


    } catch (error) {

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session start time",
                400
            );

        }

        throw error;

    }

};





// Get Doctor Session Prescription
export const getDoctorSessionPrescription = async (
    doctorId,
    startTime
) => {

    try {

        const prescription =
            await sessionsRepository
                .getDoctorSessionPrescription(
                    doctorId,
                    startTime
                );


        if (!prescription) {

            throw new AppError(
                "Booked session not found",
                404
            );

        }


        // No prescription created yet

        if (prescription.prescription_id === null) {

            return null;

        }


        return prescription;


    } catch (error) {

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session start time",
                400
            );

        }

        throw error;

    }

};



// Create or Replace Doctor Prescription
export const upsertDoctorSessionPrescription = async (
    doctorId,
    startTime,
    data
) => {

    try {

        const result =
            await sessionsRepository
                .upsertDoctorSessionPrescription(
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


        if (result.status === "MEDICINES_NOT_FOUND") {

            throw new AppError(
                "One or more medicines not found",
                404
            );

        }


        if (
            result.status !== "CREATED" &&
            result.status !== "UPDATED"
        ) {

            throw new AppError(
                "Internal server error",
                500
            );

        }


        return result;


    } catch (error) {

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session start time",
                400
            );

        }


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



// Update Booked Patient Medical Record
export const updateSessionPatientMedicalRecord = async (
    doctorId,
    startTime,
    data
) => {

    try {

        const result =
            await sessionsRepository
                .updateSessionPatientMedicalRecord(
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


        if (result.status !== "UPDATED") {

            throw new AppError(
                "Internal server error",
                500
            );

        }


        return result.data;


    } catch (error) {

        if (
            error.code === "22007" ||
            error.code === "22008"
        ) {

            throw new AppError(
                "Invalid session start time",
                400
            );

        }


        if (error.code === "23505") {

            throw new AppError(
                "Duplicate medical record entries are not allowed",
                409
            );

        }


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