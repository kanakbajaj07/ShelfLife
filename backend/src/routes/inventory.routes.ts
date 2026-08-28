import { Router } from "express";
import inventoryController from "../controllers/inventory.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/authorize.middleware";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize(["OWNER", "MANAGER"]),
    inventoryController.createBatch
);

router.get(
    "/",
    authenticate,
    authorize(["OWNER", "MANAGER", "EMPLOYEE"]),
    inventoryController.getAllBatches
);

router.get(
    "/expiring-soon",
    authenticate,
    authorize(["OWNER", "MANAGER", "EMPLOYEE"]),
    inventoryController.getExpiringSoon
);

router.get(
    "/:id",
    authenticate,
    authorize(["OWNER", "MANAGER", "EMPLOYEE"]),
    inventoryController.getBatchById
);

router.put(
    "/:id",
    authenticate,
    authorize(["OWNER", "MANAGER"]),
    inventoryController.updateBatch
);

router.patch(
    "/:id",
    authenticate,
    authorize(["OWNER", "MANAGER"]),
    inventoryController.updateBatch
);

router.delete(
    "/:id",
    authenticate,
    authorize(["OWNER", "MANAGER"]),
    inventoryController.deleteBatch
);

export default router;