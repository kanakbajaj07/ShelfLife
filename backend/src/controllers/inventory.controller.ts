import { Request, Response } from "express";
import inventoryService from "../services/inventory.service";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/apiResponse";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import AppError from "../utils/AppError";

class InventoryController {

    createBatch = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const batch = await inventoryService.createBatch({ ...req.body, store_id });

        res
            .status(201)
            .json(new ApiResponse("Inventory batch created successfully", batch));
    });

    getAllBatches = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const batches = await inventoryService.getAllBatches(store_id);

        res
            .status(200)
            .json(new ApiResponse("Inventory batches fetched successfully", batches));
    });

    getBatchById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const batch = await inventoryService.getBatchById(id as string, store_id);

        res
            .status(200)
            .json(new ApiResponse("Inventory batch fetched successfully", batch));
    });

    updateBatch = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const batch = await inventoryService.updateBatch(id as string, req.body, store_id);

        res
            .status(200)
            .json(new ApiResponse("Inventory batch updated successfully", batch));
    });

    deleteBatch = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        await inventoryService.deleteBatch(id as string, store_id);

        res
            .status(200)
            .json(new ApiResponse("Inventory batch deleted successfully"));
    });

getExpiringSoon = asyncHandler(
    async (
        req: AuthenticatedRequest,
        res: Response
    ) => {

        if (!req.user?.store_id) {

            throw new AppError(
                "Store ID not found",
                400
            );

        }

        const products =
            await inventoryService.getExpiringSoon(
                req.user.store_id
            );

        res.status(200).json(

            new ApiResponse(
                "Expiring products fetched successfully",
                products
            )

        );

    }
);

}
export default new InventoryController();