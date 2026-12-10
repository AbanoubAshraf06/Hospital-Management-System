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
    getAllInsurance
} from "../modules/insurance/insurance.controller.js";

import {
    getAllDoctors,
    getDoctorDetails,
    updateDoctorProfessional
} from "../modules/doctors/doctors.controller.js";

import {
    updateDoctorProfessionalSchema
} from "../modules/doctors/doctors.schema.js";

import {
    getAllDepartments
} from "../modules/departments/departments.controller.js";

import {
    getAllMedicines
} from "../modules/medicines/medicines.controller.js";


const router = Router();


// Authentication & Authorization

router.use(authenticate);
router.use(authorize("admin"));


// Profile Management

router.get(
    "/profile",
    getAdminProfile
);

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

router.get(
    "/accounts",
    getAllAccounts
);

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

router.delete(
    "/accounts/:userId",
    deleteAccount
);


// Patients Management

router.get(
    "/patients",
    getAllPatients
);

router.get(
    "/patients/:patientId",
    getPatientDetails
);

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


// Doctors Management

router.get(
    "/doctors",
    getAllDoctors
);

router.get(
    "/doctors/:doctorId",
    getDoctorDetails
);

router.patch(
    "/doctors/:doctorId",
    validate(updateDoctorProfessionalSchema),
    updateDoctorProfessional
);


// Departments Management

router.get(
    "/departments",
    getAllDepartments
);


// Medicines Management

router.get(
    "/medicines",
    getAllMedicines
);


export default router;