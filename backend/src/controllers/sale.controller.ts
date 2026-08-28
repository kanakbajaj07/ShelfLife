import { Request, Response } from "express";

import asyncHandler from "../utils/asyncHandler";

import saleService from "../services/sale.service";

import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import AppError from "../utils/AppError";

class SaleController {

    createSale = asyncHandler(
        async (req: AuthenticatedRequest, res: Response) => {
            const store_id = req.user?.store_id;
            if (!store_id) {
                throw new AppError("Store not found for authenticated user", 400);
            }

            const sale = await saleService.createSale({ ...req.body, store_id });

            res.status(201).json({
                success: true,
                message: "Sale created successfully",
                data: sale,
            });

        }
    );

    getAllSales = asyncHandler(
        async (req: AuthenticatedRequest, res: Response) => {

            const store_id = req.user?.store_id;
            if (!store_id) {
                throw new AppError("Store not found for authenticated user", 400);
            }

            const sales = await saleService.getAllSales(
                store_id
            );

            res.status(200).json({
                success: true,
                message: "Sales fetched successfully",
                data: sales,
            });

        }
    );

    getSaleById = asyncHandler(
        async (req: AuthenticatedRequest, res: Response) => {

            const { id } = req.params;
            const store_id = req.user?.store_id;
            if (!store_id) {
                throw new AppError("Store not found for authenticated user", 400);
            }

            const sale = await saleService.getSaleById(id as string, store_id);

            res.status(200).json({
                success: true,
                message: "Sale fetched successfully",
                data: sale,
            });

        }
    );

}

export default new SaleController();