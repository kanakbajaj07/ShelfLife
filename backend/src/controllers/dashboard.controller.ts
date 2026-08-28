import { Request, Response } from "express";
import dashboardService from "../services/dashboard.service";
import asyncHandler from "../utils/asyncHandler";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import AppError from "../utils/AppError";
import ApiResponse from "../utils/apiResponse";

class DashboardController {

    getDashboardStats = asyncHandler(
        async (req: AuthenticatedRequest, res: Response) => {
            const store_id = req.user?.store_id;
            if (!store_id) {
                throw new AppError("Store not found for authenticated user", 400);
            }

            const dashboard =
                await dashboardService.getDashboardStats(store_id);

            res.status(200).json({

                success: true,

                message: "Dashboard fetched successfully",

                data: dashboard,

            });

        }

    );

    getLowStockProducts = asyncHandler(
        async (req: AuthenticatedRequest, res: Response) => {

            const store_id = req.user?.store_id;
            if (!store_id) {
                throw new AppError("Store not found for authenticated user", 400);
            }

            const products =
                await dashboardService.getLowStockProducts(
                    store_id
                );

            res.status(200).json(
                new ApiResponse(
                    "Low stock products fetched successfully",
                    products
                )
            );
        }
    );

    getExpiringSoonCount = asyncHandler(
        async (req: AuthenticatedRequest, res: Response) => {

            const store_id = req.user?.store_id;
            if (!store_id) {
                throw new AppError("Store not found for authenticated user", 400);
            }

            const count =
                await dashboardService.getExpiringSoonCount(
                    store_id
                );

            res.status(200).json(
                new ApiResponse(
                    "Expiring soon count fetched successfully",
                    { count }
                )
            );
        }
    );

    getRecentActivity = asyncHandler(
        async (req: AuthenticatedRequest, res: Response) => {

            const store_id = req.user?.store_id;
            if (!store_id) {
                throw new AppError("Store not found for authenticated user", 400);
            }

            const activity = await dashboardService.getRecentActivity(
                store_id
            );

            res.status(200).json(
                new ApiResponse(
                    "Recent activity fetched successfully",
                    activity
                )
            );
        }
    );

    getTopSellingProduct = asyncHandler(
        async (req: AuthenticatedRequest, res: Response) => {
            const store_id = req.user?.store_id;
            if (!store_id) {
                throw new AppError("Store not found for authenticated user", 400);
            }

            const productId = await dashboardService.getTopSellingProduct(store_id);

            res.status(200).json(
                new ApiResponse("Top selling product fetched successfully", { product_id: productId })
            );
        }
    );

}

export default new DashboardController();