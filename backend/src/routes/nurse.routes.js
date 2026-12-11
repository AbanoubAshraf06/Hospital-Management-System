import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

import {
    getOwnProfile,
    updateOwnProfile
} from "../modules/nurses/nurses.controller.js";
import { updateNurseProfileSchema } from "../modules/nurses/nurses.schema.js";
import {
    getAllBloodBags,
    createBloodBag
} from "../modules/blood-bank/blood-bank.controller.js";
import { createBloodBagSchema } from "../modules/blood-bank/blood-bank.schema.js";
import { changePassword } from "../modules/users/users.controller.js";
import { changePasswordSchema } from "../modules/users/users.schema.js";

const router = Router();

router.use(authenticate);
router.use(authorize("nurse"));

router.get(
    "/profile",
    getOwnProfile
);

router.patch(
    "/profile",
    validate(updateNurseProfileSchema),
    updateOwnProfile
);

router.patch(
    "/profile/password",
    validate(changePasswordSchema),
    changePassword
);

router.get(
    "/blood-bags",
    getAllBloodBags
);

router.post(
    "/blood-bags",
    validate(createBloodBagSchema),
    createBloodBag
);

export default router;