import { Router } from "express";
import purchaseOrderItemController from "../controllers/purchaseOrderItem.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/authorize.middleware";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    purchaseOrderItemController.createPurchaseOrderItem
);

router.get(
    "/",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    purchaseOrderItemController.getAllPurchaseOrderItems
);

router.get(
    "/:id",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    purchaseOrderItemController.getPurchaseOrderItemById
);

router.put(
    "/:id",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    purchaseOrderItemController.updatePurchaseOrderItem
);

router.delete(
    "/:id",
    authenticate,
    authorize(["Owner"]),
    purchaseOrderItemController.deletePurchaseOrderItem
);

export default router;