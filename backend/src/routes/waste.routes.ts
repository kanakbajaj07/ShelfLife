import { Router } from "express";
import wasteController from "../controllers/waste.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/authorize.middleware";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize(["Owner", "Manager"]),
    wasteController.createWasteRecord
);

router.get(
    "/",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    wasteController.getAllWasteRecords
);

router.get(
    "/:id",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    wasteController.getWasteRecordById
);

router.patch(
    "/:id",
    authenticate,
    authorize(["Owner", "Manager"]),
    wasteController.updateWasteRecord
);

router.delete(
    "/:id",
    authenticate,
    authorize(["Owner"]),
    wasteController.deleteWasteRecord
);

export default router;