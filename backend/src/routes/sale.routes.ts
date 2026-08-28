import { Router } from "express";
import saleController from "../controllers/sale.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/authorize.middleware";


const router = Router();


router.post(
    "/",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    saleController.createSale
);

router.get(
    "/",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    saleController.getAllSales
);

router.get(
    "/:id",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    saleController.getSaleById
);

export default router;