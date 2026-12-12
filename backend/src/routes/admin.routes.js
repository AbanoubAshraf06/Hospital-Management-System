import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

import {
    getAdminProfile,
    updateAdminProfile,
    changePassword,
    getAllAccounts,
    createAccount,
    resetPassword,
    deleteAccount
} from "../modules/users/users.controller.js";

import {
    getUnpaidMedicineOrders,
    payMedicineOrder
} from "../modules/medicine-orders/medicine-orders.controller.js";

import {
    updateAdminProfileSchema,
    changePasswordSchema,
    createAccountSchema,
    resetPasswordSchema
} from "../modules/users/users.schema.js";

import {
    getAllPatients,
    getPatientDetails,
    assignPatientInsurance,
    removePatientInsurance
} from "../modules/patients/patients.controller.js";

import {
    assignPatientInsuranceSchema
} from "../modules/patients/patients.schema.js";

import {
    getAllInsurance,
    createInsurance,
    updateInsurance,
    deleteInsurance
} from "../modules/insurance/insurance.controller.js";

import {
    createInsuranceSchema,
    updateInsuranceSchema
} from "../modules/insurance/insurance.schema.js";

import {
    getAllDoctors,
    getDoctorDetails,
    updateDoctorProfessional
} from "../modules/doctors/doctors.controller.js";

import {
    updateDoctorProfessionalSchema
} from "../modules/doctors/doctors.schema.js";

import {
    getAllDepartments,
    createDepartment,
    updateDepartment,
    getDepartmentDoctors,
    deleteDepartment
} from "../modules/departments/departments.controller.js";

import {
    getAllMedicines,
    createMedicine,
    updateMedicine
} from "../modules/medicines/medicines.controller.js";

import {
    createMedicineSchema,
    updateMedicineSchema
} from "../modules/medicines/medicines.schema.js";

import {
    createDepartmentSchema,
    updateDepartmentSchema
} from "../modules/departments/departments.schema.js";

import {
    getAllNurses,
    getNurseDetails,
    updateNurseProfessional
} from "../modules/nurses/nurses.controller.js";

import {
    updateNurseProfessionalSchema
} from "../modules/nurses/nurses.schema.js";

import {
    getIcuRooms,
    createIcuRoom,
    updateIcuRoom,
    deleteIcuRoom
} from "../modules/icu-rooms/icu-rooms.controller.js";

import {
    createIcuRoomSchema,
    updateIcuRoomSchema
} from "../modules/icu-rooms/icu-rooms.schema.js";

import {
    getAllClinics,
    createClinic,
    getAvailableDoctors,
    updateClinic,
    deleteClinic
} from "../modules/clinics/clinics.controller.js";

import {
    createClinicSchema,
    updateClinicSchema
} from "../modules/clinics/clinics.schema.js";

import {
    getAllSessions,
    createSession,
    updateSession,
    deleteSession,
    paySession
} from "../modules/sessions/sessions.controller.js";

import {
    createSessionSchema,
    updateSessionSchema
} from "../modules/sessions/sessions.schema.js";

import {
    getAllHealthPackages,
    createHealthPackage,
    updateHealthPackage,
    deleteHealthPackage
} from "../modules/health-packages/health-packages.controller.js";

import {
    createHealthPackageSchema,
    updateHealthPackageSchema
} from "../modules/health-packages/health-packages.schema.js";

import {
    getUnpaidPackageOrders,
    payPackageOrder
} from "../modules/package-orders/package-orders.controller.js";

import {
    payPackageOrderSchema
} from "../modules/package-orders/package-orders.schema.js";

import {
    getAllIcuAdmissions,
    getIcuAdmissionDetails
} from "../modules/icu-admissions/icu-admissions.controller.js";

import {
    getAllPayments
} from "../modules/payments/payments.controller.js";

import {
    getDiscountSettings,
    getDiscountDetails,
    updateDiscountPercentage
} from "../modules/discounts/discounts.controller.js";

import {
    updateDiscountSchema
} from "../modules/discounts/discounts.schema.js";

import {
    getAdminStatistics
} from "../modules/statistics/statistics.controller.js";

const router = Router();


// Authentication & Authorization

router.use(authenticate);
router.use(authorize("admin"));

// Statistics

router.get(
    "/statistics",
    getAdminStatistics
);


// Profile Management

router.get("/profile", getAdminProfile);

router.patch(
    "/profile",
    validate(updateAdminProfileSchema),
    updateAdminProfile
);

router.patch(
    "/profile/password",
    validate(changePasswordSchema),
    changePassword
);


// Accounts Management

router.get("/accounts", getAllAccounts);

router.post(
    "/accounts",
    validate(createAccountSchema),
    createAccount
);

router.patch(
    "/accounts/:userId/password",
    validate(resetPasswordSchema),
    resetPassword
);

router.delete("/accounts/:userId", deleteAccount);


// Patients Management

router.get("/patients", getAllPatients);

router.get("/patients/:patientId", getPatientDetails);

router.put(
    "/patients/:patientId/insurance",
    validate(assignPatientInsuranceSchema),
    assignPatientInsurance
);

router.delete(
    "/patients/:patientId/insurance",
    removePatientInsurance
);


// Insurance Management

router.get(
    "/insurance",
    getAllInsurance
);

router.post(
    "/insurance",
    validate(createInsuranceSchema),
    createInsurance
);

router.patch(
    "/insurance/:insuranceId",
    validate(updateInsuranceSchema),
    updateInsurance
);

router.delete(
    "/insurance/:insuranceId",
    deleteInsurance
);


// Doctors Management

router.get("/doctors", getAllDoctors);

router.get("/doctors/:doctorId", getDoctorDetails);

router.patch(
    "/doctors/:doctorId",
    validate(updateDoctorProfessionalSchema),
    updateDoctorProfessional
);


// Departments Management

router.get("/departments", getAllDepartments);

router.post(
    "/departments",
    validate(createDepartmentSchema),
    createDepartment
);

router.get(
    "/departments/:departmentId/doctors",
    getDepartmentDoctors
);

router.patch(
    "/departments/:departmentId",
    validate(updateDepartmentSchema),
    updateDepartment
);

router.delete(
    "/departments/:departmentId",
    deleteDepartment
);


// Medicines Management

router.get(
    "/medicines",
    getAllMedicines
);

router.post(
    "/medicines",
    validate(createMedicineSchema),
    createMedicine
);

router.patch(
    "/medicines/:medicineId",
    validate(updateMedicineSchema),
    updateMedicine
);

// Medicine Orders Management

router.get(
    "/medicine-orders/unpaid",
    getUnpaidMedicineOrders
);

router.patch(
    "/medicine-orders/:patientId/:medicineId/:orderTime/pay",
    payMedicineOrder
);


// Nurses Management

router.get("/nurses", getAllNurses);

router.get("/nurses/:nurseId", getNurseDetails);

router.patch(
    "/nurses/:nurseId",
    validate(updateNurseProfessionalSchema),
    updateNurseProfessional
);


// ICU Rooms

router.get("/icu-rooms", getIcuRooms);

router.post(
    "/icu-rooms",
    validate(createIcuRoomSchema),
    createIcuRoom
);

router.patch(
    "/icu-rooms/:roomId",
    validate(updateIcuRoomSchema),
    updateIcuRoom
);

router.delete(
    "/icu-rooms/:roomId",
    deleteIcuRoom
);


// Clinics Management

router.get("/clinics", getAllClinics);

router.get(
    "/clinics/available-doctors",
    getAvailableDoctors
);

router.post(
    "/clinics",
    validate(createClinicSchema),
    createClinic
);

router.patch(
    "/clinics/:clinicId",
    validate(updateClinicSchema),
    updateClinic
);

router.delete(
    "/clinics/:clinicId",
    deleteClinic
);


// Sessions Management

router.get("/sessions", getAllSessions);

router.post(
    "/sessions",
    validate(createSessionSchema),
    createSession
);

router.patch(
    "/sessions/:doctorId/:startTime",
    validate(updateSessionSchema),
    updateSession
);

router.delete(
    "/sessions/:doctorId/:startTime",
    deleteSession
);

router.patch(
    "/sessions/:doctorId/:startTime/pay",
    paySession
);

// Health Packages Management

router.get(
    "/health-packages",
    getAllHealthPackages
);

router.post(
    "/health-packages",
    validate(createHealthPackageSchema),
    createHealthPackage
);

router.patch(
    "/health-packages/:packageId",
    validate(updateHealthPackageSchema),
    updateHealthPackage
);

router.delete(
    "/health-packages/:packageId",
    deleteHealthPackage
);

// Package Orders Management

router.get(
    "/package-orders/unpaid",
    getUnpaidPackageOrders
);

router.patch(
    "/package-orders/:patientId/:packageId/:orderTime/pay",
    validate(payPackageOrderSchema),
    payPackageOrder
);

// ICU Admissions

router.get(
    "/icu-admissions",
    getAllIcuAdmissions
);

router.get(
    "/icu-admissions/:admitId",
    getIcuAdmissionDetails
);


// Payments

router.get(
    "/payments",
    getAllPayments
);

// Discounts

router.get(
    "/discounts",
    getDiscountSettings
);

router.get(
    "/discounts/:type",
    getDiscountDetails
);

router.patch(
    "/discounts/:type",
    validate(updateDiscountSchema),
    updateDiscountPercentage
);

export default router;