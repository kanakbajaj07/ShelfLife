import { Router } from "express";
import reportController from "../controllers/report.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/authorize.middleware";

const router = Router();

router.get("/sales", authenticate, authorize(["OWNER", "MANAGER", "EMPLOYEE"]), reportController.getSalesReport);
router.get("/purchases", authenticate, authorize(["OWNER", "MANAGER", "EMPLOYEE"]), reportController.getPurchaseReport);
router.get("/inventory", authenticate, authorize(["OWNER", "MANAGER", "EMPLOYEE"]), reportController.getInventoryReport);
router.get("/waste", authenticate, authorize(["OWNER", "MANAGER", "EMPLOYEE"]), reportController.getWasteReport);
router.get("/summary", authenticate, authorize(["OWNER", "MANAGER", "EMPLOYEE"]), reportController.getBusinessSummary);

export default router;