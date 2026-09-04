import { Router } from "express";

import userController
    from "../controllers/user.controller";

import { authenticate, verifyFirebaseToken }
    from "../middlewares/auth.middleware";

import { authorize }
    from "../middlewares/authorize.middleware";


const router = Router();


// Get logged-in user
router.get(
    "/me",
    authenticate,
    authorize([
        "Owner",
        "Manager",
        "Employee"
    ]),
    userController.getCurrentUser
);


// Sync Firebase user with PostgreSQL
router.post(
    "/sync",
    verifyFirebaseToken,
    userController.syncUser
);

// Update user phone number
router.put(
    "/me/phone",
    authenticate,
    userController.updatePhone
);

export default router;