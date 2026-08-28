import { Request, Response } from "express";
import categoryService from "../services/category.service";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/apiResponse";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import AppError from "../utils/AppError";

class CategoryController {
    // Create Category
    createCategory = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const category = await categoryService.createCategory({ ...req.body, store_id });

        res
            .status(201)
            .json(new ApiResponse("Category created successfully", category));
    });

    // Get All Categories
    getAllCategories = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const categories = await categoryService.getAllCategories(store_id);

        res
            .status(200)
            .json(new ApiResponse("Categories fetched successfully", categories));
    });

    // Get Category By ID
    getCategoryById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const category = await categoryService.getCategoryById(id as string, store_id);

        res
            .status(200)
            .json(new ApiResponse("Category fetched successfully", category));
    });

    // Update Category
    updateCategory = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const category = await categoryService.updateCategory(id as string, req.body, store_id);

        res
            .status(200)
            .json(new ApiResponse("Category updated successfully", category));
    });

    // Delete Category (Soft Delete)
    deleteCategory = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        await categoryService.deleteCategory(id as string, store_id);

        res
            .status(200)
            .json(new ApiResponse("Category deleted successfully"));
    });
}

export default new CategoryController();