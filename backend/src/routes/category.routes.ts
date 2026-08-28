import { Router } from "express";
import categoryController from "../controllers/category.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/authorize.middleware";

const router = Router();

router.post(
    "/",
    authenticate,
    authorize(["Owner", "Manager"]),
    categoryController.createCategory
);

router.get(
    "/",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    categoryController.getAllCategories
);

router.get(
    "/:id",
    authenticate,
    authorize(["Owner", "Manager", "Employee"]),
    categoryController.getCategoryById
);


router.put(
    "/:id",
    authenticate,
    authorize(["Owner", "Manager"]),
    categoryController.updateCategory
);


router.patch(
    "/:id",
    authenticate,
    authorize(["Owner", "Manager"]),
    categoryController.updateCategory
);

router.delete(
    "/:id",
    authenticate,
    authorize(["Owner"]),
    categoryController.deleteCategory
);

export default router;