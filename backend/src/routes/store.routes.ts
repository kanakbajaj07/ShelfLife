import { Router } from "express";
import storeController from "../controllers/store.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/authorize.middleware";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize(["Owner"]),
    storeController.createStore
);

router.get(
    "/",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    storeController.getAllStores
);

router.get(
    "/me",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    storeController.getMyStore
);

router.put(
    "/me",
    authenticate,
    authorize(["Owner"]),
    storeController.updateMyStore
);

router.get(
    "/:id",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    storeController.getStoreById
);

router.put(
    "/:id",
    authenticate,
    authorize(["Owner"]),
    storeController.updateStore
);

router.delete(
    "/:id",
    authenticate,
    authorize(["Owner"]),
    storeController.deleteStore
);

export default router;