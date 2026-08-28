import { Request, Response } from "express";
import purchaseOrderItemService from "../services/purchaseOrderItem.service";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/apiResponse";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import AppError from "../utils/AppError";

class PurchaseOrderItemController {

    createPurchaseOrderItem = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const item = await purchaseOrderItemService.createPurchaseOrderItem({ ...req.body, store_id });

        res
            .status(201)
            .json(new ApiResponse("Purchase Order Item created successfully", item));
    });

getAllPurchaseOrderItems = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {

    const { purchase_order_id } = req.query;
    const store_id = req.user?.store_id;
    if (!store_id) {
        throw new AppError("Store not found for authenticated user", 400);
    }

    const items = await purchaseOrderItemService.getAllPurchaseOrderItems(
        purchase_order_id as string,
        store_id
    );

    res
        .status(200)
        .json(new ApiResponse("Purchase Order Items fetched successfully", items));
});

getPurchaseOrderItemById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {

    const { id } = req.params;
    const store_id = req.user?.store_id;
    if (!store_id) {
        throw new AppError("Store not found for authenticated user", 400);
    }

    const item = await purchaseOrderItemService.getPurchaseOrderItemById(id as string, store_id);

    res
        .status(200)
        .json(new ApiResponse("Purchase Order Item fetched successfully", item));
});

updatePurchaseOrderItem = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {

    const { id } = req.params;
    const store_id = req.user?.store_id;
    if (!store_id) {
        throw new AppError("Store not found for authenticated user", 400);
    }

    const item = await purchaseOrderItemService.updatePurchaseOrderItem(
        id as string,
        req.body,
        store_id
    );

    res
        .status(200)
        .json(new ApiResponse("Purchase Order Item updated successfully", item));
});

deletePurchaseOrderItem = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {

    const { id } = req.params;
    const store_id = req.user?.store_id;
    if (!store_id) {
        throw new AppError("Store not found for authenticated user", 400);
    }

    await purchaseOrderItemService.deletePurchaseOrderItem(id as string, store_id);

    res
        .status(200)
        .json(new ApiResponse("Purchase Order Item deleted successfully"));
});


}
export default new PurchaseOrderItemController();