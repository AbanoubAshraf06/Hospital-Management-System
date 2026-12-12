import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

import {
    getOwnProfile,
    updateOwnProfile
} from "../modules/nurses/nurses.controller.js";

import {
    updateNurseProfileSchema
} from "../modules/nurses/nurses.schema.js";

import {
    getAllBloodBags,
    createBloodBag
} from "../modules/blood-bank/blood-bank.controller.js";

import {
    createBloodBagSchema
} from "../modules/blood-bank/blood-bank.schema.js";

import {
    getNurseRoomAdmissions,
    dischargePatientAdmission,
    getNurseAdmissionVitalSigns,
    getNurseAdmissionVitalSignDetails,
    createNurseAdmissionVitalSign,
    updateNurseAdmissionVitalSign
} from "../modules/icu-admissions/icu-admissions.controller.js";

import {
    changePassword
} from "../modules/users/users.controller.js";

import {
    changePasswordSchema
} from "../modules/users/users.schema.js";

import {
    getNurseBloodRequests,
    fulfillNurseBloodRequest
} from "../modules/blood-requests/blood-requests.controller.js";


const router = Router();

router.use(authenticate);
router.use(authorize("nurse"));


// ==================== Profile ====================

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


// ==================== Blood Bank ====================

router.get(
    "/blood-bags",
    getAllBloodBags
);

router.post(
    "/blood-bags",
    validate(createBloodBagSchema),
    createBloodBag
);


// ==================== ICU Admissions ====================

router.get(
    "/admissions",
    getNurseRoomAdmissions
);

router.patch(
    "/admissions/:admitId/discharge",
    dischargePatientAdmission
);


// ==================== Vital Signs ====================

router.get(
    "/admissions/:admitId/vital-signs",
    getNurseAdmissionVitalSigns
);

router.post(
    "/admissions/:admitId/vital-signs",
    createNurseAdmissionVitalSign
);

router.get(
    "/admissions/:admitId/vital-signs/:readingTime",
    getNurseAdmissionVitalSignDetails
);

router.patch(
    "/admissions/:admitId/vital-signs/:readingTime",
    updateNurseAdmissionVitalSign
);


// ==================== Blood Requests ====================

router.get(
    "/blood-requests",
    getNurseBloodRequests
);

router.patch(
    "/blood-requests/:requestId/fulfill",
    fulfillNurseBloodRequest
);


export default router;