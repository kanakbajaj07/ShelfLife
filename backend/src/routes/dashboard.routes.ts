import { Router } from "express";
import dashboardController from "../controllers/dashboard.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/authorize.middleware";

const router = Router();

router.get(
    "/",
    authenticate,
    authorize(["OWNER", "MANAGER", "EMPLOYEE"]),
    dashboardController.getDashboardStats
);

router.get(
    "/low-stock",
    authenticate,
    authorize(["OWNER", "MANAGER", "EMPLOYEE"]),
    dashboardController.getLowStockProducts
);

router.get(
    "/expiring-soon/count",
    authenticate,
    authorize(["OWNER", "MANAGER", "EMPLOYEE"]),
    dashboardController.getExpiringSoonCount
);

router.get(
    "/recent-activity",
    authenticate,
    authorize(["OWNER", "MANAGER", "EMPLOYEE"]),
    dashboardController.getRecentActivity
);

router.get(
    "/top-product",
    authenticate,
    authorize(["OWNER", "MANAGER", "EMPLOYEE"]),
    dashboardController.getTopSellingProduct
);

export default router;