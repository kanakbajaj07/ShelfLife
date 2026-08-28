import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/authorize.middleware";
import notificationPreferenceController from "../controllers/notificationPreference.controller";

const router = Router();

// Protect all routes with authentication and Owner authorization
router.use(authenticate);
router.use(authorize(["Owner"]));

router.get("/", notificationPreferenceController.getPreferences);
router.put("/", notificationPreferenceController.updatePreferences);

export default router;
