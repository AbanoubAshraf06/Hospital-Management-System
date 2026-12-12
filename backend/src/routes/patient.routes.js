import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

import {
    getOwnProfile,
    updateOwnProfile,
    getOwnInsurance,
    getOwnMedicalRecord
} from "../modules/patients/patients.controller.js";

import {
    updatePatientProfileSchema
} from "../modules/patients/patients.schema.js";

import {
    getAvailableMedicines
} from "../modules/medicines/medicines.controller.js";

import {
    getPatientMedicineOrders,
    orderMedicine,
    cancelMedicineOrder
} from "../modules/medicine-orders/medicine-orders.controller.js";

import {
    orderMedicineSchema
} from "../modules/medicine-orders/medicine-orders.schema.js";

import {
    getAllHealthPackages
} from "../modules/health-packages/health-packages.controller.js";

import {
    getPatientPackageOrders,
    purchaseHealthPackage,
    cancelPackageOrder
} from "../modules/package-orders/package-orders.controller.js";

import {
    getPatientIcuAdmissions,
    getPatientIcuAdmissionDetails
} from "../modules/icu-admissions/icu-admissions.controller.js";

import {
    getPatientPayments,
    getPatientPaymentSummary
} from "../modules/payments/payments.controller.js";

import {
    getPatientDiscounts,
    getDiscountSettings
} from "../modules/discounts/discounts.controller.js";

import {
    getAvailableSessions,
    getPatientSessions,
    getSessionFeedback,
    getSessionPrescription,
    bookSession,
    cancelSessionBooking,
    addSessionFeedback,
    updateSessionFeedback,
    deleteSessionFeedback
} from "../modules/sessions/sessions.controller.js";

import {
    addSessionFeedbackSchema,
    updateSessionFeedbackSchema
} from "../modules/sessions/sessions.schema.js";

import {
    changePassword
} from "../modules/users/users.controller.js";

import {
    changePasswordSchema
} from "../modules/users/users.schema.js";


const router = Router();

router.use(authenticate);
router.use(authorize("patient"));


// ==================== Profile ====================

router.get(
    "/profile",
    getOwnProfile
);

router.patch(
    "/profile",
    validate(updatePatientProfileSchema),
    updateOwnProfile
);

router.get(
    "/insurance",
    getOwnInsurance
);

router.get(
    "/medical-record",
    getOwnMedicalRecord
);


// ==================== Medicines ====================

router.get(
    "/medicines",
    getAvailableMedicines
);

router.get(
    "/medicine-orders",
    getPatientMedicineOrders
);

router.post(
    "/medicine-orders",
    validate(orderMedicineSchema),
    orderMedicine
);

router.delete(
    "/medicine-orders/:medicineId/:orderTime",
    cancelMedicineOrder
);


// ==================== Health Packages ====================

router.get(
    "/health-packages",
    getAllHealthPackages
);

router.post(
    "/health-packages/:packageId/purchase",
    purchaseHealthPackage
);

router.get(
    "/package-orders",
    getPatientPackageOrders
);

router.delete(
    "/package-orders/:packageId/:orderTime",
    cancelPackageOrder
);


// ==================== ICU Admissions ====================

router.get(
    "/icu-admissions",
    getPatientIcuAdmissions
);

router.get(
    "/icu-admissions/:admitId",
    getPatientIcuAdmissionDetails
);


// ==================== Payments ====================

router.get(
    "/payments",
    getPatientPayments
);

router.get(
    "/payments/summary",
    getPatientPaymentSummary
);


// ==================== Discounts ====================

router.get(
    "/discounts",
    getPatientDiscounts
);

router.get(
    "/discounts/settings",
    getDiscountSettings
);


// ==================== Sessions ====================

router.get(
    "/sessions",
    getPatientSessions
);

router.get(
    "/sessions/available",
    getAvailableSessions
);

router.get(
    "/sessions/:doctorId/:startTime/feedback",
    getSessionFeedback
);

router.get(
    "/sessions/:doctorId/:startTime/prescription",
    getSessionPrescription
);

router.post(
    "/sessions/:doctorId/:startTime/feedback",
    validate(addSessionFeedbackSchema),
    addSessionFeedback
);

router.patch(
    "/sessions/:doctorId/:startTime/feedback",
    validate(updateSessionFeedbackSchema),
    updateSessionFeedback
);

router.delete(
    "/sessions/:doctorId/:startTime/feedback",
    deleteSessionFeedback
);

router.post(
    "/sessions/:doctorId/:startTime/book",
    bookSession
);

router.delete(
    "/sessions/:doctorId/:startTime",
    cancelSessionBooking
);


// ==================== Password ====================

router.patch(
    "/profile/password",
    validate(changePasswordSchema),
    changePassword
);


export default router;