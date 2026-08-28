"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const purchaseOrderItem_service_1 = __importDefault(require("../services/purchaseOrderItem.service"));
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const apiResponse_1 = __importDefault(require("../utils/apiResponse"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class PurchaseOrderItemController {
    createPurchaseOrderItem = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const item = await purchaseOrderItem_service_1.default.createPurchaseOrderItem({ ...req.body, store_id });
        res
            .status(201)
            .json(new apiResponse_1.default("Purchase Order Item created successfully", item));
    });
    getAllPurchaseOrderItems = (0, asyncHandler_1.default)(async (req, res) => {
        const { purchase_order_id } = req.query;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const items = await purchaseOrderItem_service_1.default.getAllPurchaseOrderItems(purchase_order_id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Purchase Order Items fetched successfully", items));
    });
    getPurchaseOrderItemById = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const item = await purchaseOrderItem_service_1.default.getPurchaseOrderItemById(id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Purchase Order Item fetched successfully", item));
    });
    updatePurchaseOrderItem = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const item = await purchaseOrderItem_service_1.default.updatePurchaseOrderItem(id, req.body, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Purchase Order Item updated successfully", item));
    });
    deletePurchaseOrderItem = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        await purchaseOrderItem_service_1.default.deletePurchaseOrderItem(id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Purchase Order Item deleted successfully"));
    });
}
exports.default = new PurchaseOrderItemController();
