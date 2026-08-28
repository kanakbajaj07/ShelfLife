import { Router } from "express";
import purchaseOrderController from "../controllers/purchaseOrder.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/authorize.middleware";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    purchaseOrderController.createPurchaseOrder
);

router.get(
    "/",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    purchaseOrderController.getAllPurchaseOrders
);

router.get(
    "/:id",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    purchaseOrderController.getPurchaseOrderById
);

router.put(
    "/:id",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    purchaseOrderController.updatePurchaseOrder
);

router.delete(
    "/:id",
    authenticate,
    authorize(["Owner"]),
    purchaseOrderController.deletePurchaseOrder
);

router.post(
    "/:id/receive",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    purchaseOrderController.receivePurchaseOrder
);

export default router;