import { Router } from "express";
import expiredProductController from "../controllers/expiredProduct.controller";

const router = Router();

router.get(
    "/",
    expiredProductController.getExpiredProducts
);

export default router;