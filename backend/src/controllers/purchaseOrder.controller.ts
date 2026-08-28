import { Request, Response } from "express";
import purchaseOrderService from "../services/purchaseOrder.service";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/apiResponse";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import AppError from "../utils/AppError";

class PurchaseOrderController {
    createPurchaseOrder = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const order = await purchaseOrderService.createPurchaseOrder({ ...req.body, store_id });

        res
            .status(201)
            .json(new ApiResponse("Purchase Order created successfully", order));
    });

    getAllPurchaseOrders = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const orders = await purchaseOrderService.getAllPurchaseOrders(store_id);

        res
            .status(200)
            .json(new ApiResponse("Purchase Orders fetched successfully", orders));
    });

    getPurchaseOrderById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {

        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const order = await purchaseOrderService.getPurchaseOrderById(id as string, store_id);

        res
            .status(200)
            .json(new ApiResponse("Purchase Order fetched successfully", order));
    });

    updatePurchaseOrder = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {

        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const order = await purchaseOrderService.updatePurchaseOrder(
            id as string,
            req.body,
            store_id
        );

        res
            .status(200)
            .json(new ApiResponse("Purchase Order updated successfully", order));
    });

    deletePurchaseOrder = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {

        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        await purchaseOrderService.deletePurchaseOrder(id as string, store_id);

        res
            .status(200)
            .json(new ApiResponse("Purchase Order deleted successfully"));
    });

    receivePurchaseOrder = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {

        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError("Store not found for authenticated user", 400);
        }

        const purchaseOrder =
            await purchaseOrderService.receivePurchaseOrder(
                id as string,
                req.body,
                store_id
            );

        res.status(200).json(
            new ApiResponse(
                "Purchase Order received successfully",
                purchaseOrder
            )
        );
    }
);


}
export default new PurchaseOrderController();
