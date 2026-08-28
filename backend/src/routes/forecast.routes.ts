import { Router } from "express";
import forecastController from "../controllers/forecast.controller";
import { authenticate } from "../middlewares/auth.middleware";

import { authorize } from "../middlewares/authorize.middleware";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize(["OWNER", "MANAGER", "EMPLOYEE"]),
    forecastController.generateForecast
);

export default router;