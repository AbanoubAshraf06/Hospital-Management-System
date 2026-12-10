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

const router = Router();

router.use(authenticate);
router.use(authorize("admin"));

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

export default router;