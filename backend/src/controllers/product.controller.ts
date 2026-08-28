import { Request, Response } from "express";
import productService from "../services/product.service";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/apiResponse";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";

import AppError from "../utils/AppError";

class ProductController {

    createProduct = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const product = await productService.createProduct({ ...req.body, store_id });

        res
            .status(201)
            .json(new ApiResponse("Product created successfully", product));
    });

    getAllProducts = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const products = await productService.getAllProducts(store_id);

    res
        .status(200)
        .json(new ApiResponse("Products fetched successfully", products));
});

    getProductById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const product = await productService.getProductById(id as string, store_id);

        res
            .status(200)
            .json(new ApiResponse("Product fetched successfully", product));
    });

    updateProduct = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const product = await productService.updateProduct(id as string, req.body, store_id);

        res
            .status(200)
            .json(new ApiResponse("Product updated successfully", product));
    });

    deleteProduct = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        await productService.deleteProduct(id as string, store_id);

        res
            .status(200)
            .json(new ApiResponse("Product deleted successfully"));
    });
}
export default new ProductController();