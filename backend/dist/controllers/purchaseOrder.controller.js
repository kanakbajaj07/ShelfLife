"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const purchaseOrder_service_1 = __importDefault(require("../services/purchaseOrder.service"));
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const apiResponse_1 = __importDefault(require("../utils/apiResponse"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class PurchaseOrderController {
    createPurchaseOrder = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const order = await purchaseOrder_service_1.default.createPurchaseOrder({ ...req.body, store_id });
        res
            .status(201)
            .json(new apiResponse_1.default("Purchase Order created successfully", order));
    });
    getAllPurchaseOrders = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const orders = await purchaseOrder_service_1.default.getAllPurchaseOrders(store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Purchase Orders fetched successfully", orders));
    });
    getPurchaseOrderById = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const order = await purchaseOrder_service_1.default.getPurchaseOrderById(id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Purchase Order fetched successfully", order));
    });
    updatePurchaseOrder = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const order = await purchaseOrder_service_1.default.updatePurchaseOrder(id, req.body, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Purchase Order updated successfully", order));
    });
    deletePurchaseOrder = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        await purchaseOrder_service_1.default.deletePurchaseOrder(id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Purchase Order deleted successfully"));
    });
    receivePurchaseOrder = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const purchaseOrder = await purchaseOrder_service_1.default.receivePurchaseOrder(id, req.body, store_id);
        res.status(200).json(new apiResponse_1.default("Purchase Order received successfully", purchaseOrder));
    });
}
exports.default = new PurchaseOrderController();
