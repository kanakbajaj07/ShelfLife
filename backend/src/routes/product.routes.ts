import { Router } from "express";
import productController from "../controllers/product.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/authorize.middleware";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize(["OWNER", "MANAGER"]),
    productController.createProduct
);

router.get(
    "/",
    authenticate,
    authorize(["OWNER", "MANAGER", "EMPLOYEE"]),
    productController.getAllProducts
);

router.get(
    "/:id",
    authenticate,
    authorize(["OWNER", "MANAGER", "EMPLOYEE"]),
    productController.getProductById
);

router.put(
    "/:id",
    authenticate,
    authorize(["OWNER", "MANAGER"]),
    productController.updateProduct
);

router.patch(
    "/:id",
    authenticate,
    authorize(["OWNER", "MANAGER"]),
    productController.updateProduct
);

router.delete(
    "/:id",
    authenticate,
    authorize(["OWNER", "MANAGER"]),
    productController.deleteProduct
);

export default router;