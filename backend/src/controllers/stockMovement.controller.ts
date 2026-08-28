import { Request, Response } from "express";
import stockMovementService from "../services/stockMovement.service";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/apiResponse";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import AppError from "../utils/AppError";

class StockMovementController {

    createStockMovement = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const movement = await stockMovementService.createStockMovement({ ...req.body, store_id });

        res
            .status(201)
            .json(
                new ApiResponse(
                    "Stock Movement created successfully",
                    movement
                )
            );
    });

    getAllStockMovements = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {

        const { batch_id } = req.query;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const movements = await stockMovementService.getAllStockMovements(
            batch_id as string,
            store_id
        );

        res
            .status(200)
            .json(
                new ApiResponse(
                    "Stock Movements fetched successfully",
                    movements
                )
            );
    });

    getStockMovementById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {

        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const movement = await stockMovementService.getStockMovementById(id as string, store_id);

        res
            .status(200)
            .json(
                new ApiResponse(
                    "Stock Movement fetched successfully",
                    movement
                )
            );
    });

    updateStockMovement = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {

        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const movement = await stockMovementService.updateStockMovement(
            id as string,
            req.body,
            store_id
        );

        res
            .status(200)
            .json(
                new ApiResponse(
                    "Stock Movement updated successfully",
                    movement
                )
            );
    });

    deleteStockMovement = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {

        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        await stockMovementService.deleteStockMovement(id as string, store_id);

        res
            .status(200)
            .json(
                new ApiResponse(
                    "Stock Movement deleted successfully"
                )
            );
    });

}
export default new StockMovementController();