import { Router } from "express";
import lowStockController from "../controllers/lowStock.controller";

const router = Router();

router.get(
    "/",
    lowStockController.getLowStockProducts
);

export default router;