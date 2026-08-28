import { Router } from "express";
import supplierController from "../controllers/supplier.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/authorize.middleware";

const router = Router();


router.post(
    "/",
    authenticate,
    authorize(["OWNER", "MANAGER"]),
    supplierController.createSupplier
);


router.get(
    "/",
    authenticate,
    authorize(["OWNER", "MANAGER", "EMPLOYEE"]),
    supplierController.getAllSuppliers
);


router.get(
    "/:id",
    authenticate,
    authorize(["OWNER", "MANAGER", "EMPLOYEE"]),
    supplierController.getSupplierById
);

router.put(
    "/:id",
    authenticate,
    authorize(["OWNER", "MANAGER"]),
    supplierController.updateSupplier
);

router.delete(
    "/:id",
    authenticate,
    authorize(["OWNER"]),
    supplierController.deleteSupplier
);

export default router;