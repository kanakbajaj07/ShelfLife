import { Router } from "express";
import expiringProductController from "../controllers/expiringProduct.controller";

const router = Router();

router.get(
    "/",
    expiringProductController.getExpiringProducts
);

export default router;