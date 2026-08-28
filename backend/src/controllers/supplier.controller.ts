import { Request, Response } from "express";
import supplierService from "../services/supplier.service";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/apiResponse";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import AppError from "../utils/AppError";

class SupplierController {
    createSupplier = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const supplier = await supplierService.createSupplier({ ...req.body, store_id });

        res
            .status(201)
            .json(new ApiResponse("Supplier created successfully", supplier));
    });

    getAllSuppliers = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const suppliers = await supplierService.getAllSuppliers(store_id);

        res
            .status(200)
            .json(new ApiResponse("Suppliers fetched successfully", suppliers));
    });

    getSupplierById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const supplier = await supplierService.getSupplierById(id as string, store_id);

        res
            .status(200)
            .json(new ApiResponse("Supplier fetched successfully", supplier));
    });

    updateSupplier = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const supplier = await supplierService.updateSupplier(id as string, req.body, store_id);

        res
            .status(200)
            .json(new ApiResponse("Supplier updated successfully", supplier));
    });

    deleteSupplier = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        await supplierService.deleteSupplier(id as string, store_id);

        res
            .status(200)
            .json(new ApiResponse("Supplier deleted successfully"));
    });

}
export default new SupplierController();