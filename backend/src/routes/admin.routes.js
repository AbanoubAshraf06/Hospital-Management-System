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
    getPatientDetails
} from "../modules/patients/patients.controller.js";

const router = Router();

// Authentication & Authorization

router.use(authenticate);
router.use(authorize("admin"));

// Profile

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

export default router;