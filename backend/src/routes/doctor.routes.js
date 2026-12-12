import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";


// Doctors

import {
    getOwnProfile,
    updateOwnProfile
} from "../modules/doctors/doctors.controller.js";

import {
    updateDoctorProfileSchema
} from "../modules/doctors/doctors.schema.js";


// Users

import {
    changePassword
} from "../modules/users/users.controller.js";

import {
    changePasswordSchema
} from "../modules/users/users.schema.js";


// Sessions

import {
    getDoctorSessions,
    getSessionPatientMedicalRecord,
    updateSessionPatientMedicalRecord,
    getDoctorSessionFeedback,
    getDoctorSessionPrescription,
    upsertDoctorSessionPrescription
} from "../modules/sessions/sessions.controller.js";


// Medicines

import {
    getAllMedicines
} from "../modules/medicines/medicines.controller.js";


// ICU Rooms

import {
    getDoctorICURooms
} from "../modules/icu-rooms/icu-rooms.controller.js";


// ICU Admissions

import {
    createDoctorICUAdmission,
    getDoctorICUAdmissions,
    getDoctorICUAdmissionDetails,
    updateDoctorICUAdmissionSeverity
} from "../modules/icu-admissions/icu-admissions.controller.js";

// Blood Requests

import {
    createDoctorBloodRequest,
    cancelDoctorBloodRequest
} from "../modules/blood-requests/blood-requests.controller.js";

const router = Router();

router.use(authenticate);
router.use(authorize("doctor"));


// ==================== Profile ====================

router.get(
    "/profile",
    getOwnProfile
);

router.patch(
    "/profile",
    validate(updateDoctorProfileSchema),
    updateOwnProfile
);

router.patch(
    "/profile/password",
    validate(changePasswordSchema),
    changePassword
);


// ==================== Sessions ====================

router.get(
    "/sessions",
    getDoctorSessions
);

router.get(
    "/sessions/:startTime/patient",
    getSessionPatientMedicalRecord
);

router.patch(
    "/sessions/:startTime/patient",
    updateSessionPatientMedicalRecord
);

router.get(
    "/sessions/:startTime/feedback",
    getDoctorSessionFeedback
);

router.get(
    "/sessions/:startTime/prescription",
    getDoctorSessionPrescription
);

router.put(
    "/sessions/:startTime/prescription",
    upsertDoctorSessionPrescription
);


// ==================== Medicines ====================

router.get(
    "/medicines",
    getAllMedicines
);


// ==================== ICU Rooms ====================

router.get(
    "/icu-rooms",
    getDoctorICURooms
);


// ==================== ICU Admissions ====================

router.post(
    "/sessions/:startTime/icu-admissions",
    createDoctorICUAdmission
);

router.get(
    "/icu-admissions",
    getDoctorICUAdmissions
);

router.get(
    "/icu-admissions/:admitId",
    getDoctorICUAdmissionDetails
);

router.patch(
    "/icu-admissions/:admitId/severity",
    updateDoctorICUAdmissionSeverity
);


// ==================== Blood Requests ====================

router.post(
    "/icu-admissions/:admitId/blood-requests",
    createDoctorBloodRequest
);

router.patch(
    "/blood-requests/:requestId/cancel",
    cancelDoctorBloodRequest
);

export default router;