import { Router } from "express";
import stockMovementController from "../controllers/stockMovement.controller";
const router = Router();

router.post("/", stockMovementController.createStockMovement);

router.get("/", stockMovementController.getAllStockMovements);


router.get("/:id", stockMovementController.getStockMovementById);

router.put("/:id", stockMovementController.updateStockMovement);

router.delete("/:id", stockMovementController.deleteStockMovement);

export default router;