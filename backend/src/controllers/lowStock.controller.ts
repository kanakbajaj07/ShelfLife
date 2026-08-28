import { Request, Response } from "express";
import asyncHandler from "../utils/asyncHandler";
import lowStockService from "../services/lowStock.service";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import AppError from "../utils/AppError";

class LowStockController {

    getLowStockProducts = asyncHandler(
        async (req: AuthenticatedRequest, res: Response) => {
            const store_id = req.user?.store_id;
            if (!store_id) {
                throw new AppError("Store not found for authenticated user", 400);
            }

            const products =
                await lowStockService.getLowStockProducts(store_id);

            res.status(200).json({

                success: true,

                message: "Low stock products fetched successfully",

                data: products,

            });

        }

    );

}

export default new LowStockController();