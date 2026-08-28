"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const purchaseOrderItem_repository_1 = __importDefault(require("../repositories/purchaseOrderItem.repository"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class PurchaseOrderItemService {
    async createPurchaseOrderItem(data) {
        if (!data.purchase_order_id) {
            throw new AppError_1.default("Purchase Order ID is required", 400);
        }
        if (!data.product_id) {
            throw new AppError_1.default("Product ID is required", 400);
        }
        if (!data.quantity || data.quantity <= 0) {
            throw new AppError_1.default("Quantity must be greater than 0", 400);
        }
        // Verify purchase order belongs to store
        if (!data.store_id) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        const store_id = data.store_id;
        const purchaseOrderRepository = require("../repositories/purchaseOrder.repository").default;
        const po = await purchaseOrderRepository.findById(data.purchase_order_id, store_id);
        if (!po) {
            throw new AppError_1.default("Purchase order not found for this store", 404);
        }
        return await purchaseOrderItem_repository_1.default.create(data);
    }
    async getAllPurchaseOrderItems(purchase_order_id, store_id) {
        if (!purchase_order_id) {
            throw new AppError_1.default("Purchase Order ID is required", 400);
        }
        return await purchaseOrderItem_repository_1.default.findAll(purchase_order_id, store_id);
    }
    async getPurchaseOrderItemById(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Purchase Order Item ID is required", 400);
        }
        const item = await purchaseOrderItem_repository_1.default.findById(id, store_id);
        if (!item) {
            throw new AppError_1.default("Purchase Order Item not found", 404);
        }
        return item;
    }
    async updatePurchaseOrderItem(id, data, store_id) {
        if (!id) {
            throw new AppError_1.default("Purchase Order Item ID is required", 400);
        }
        const item = await purchaseOrderItem_repository_1.default.update(id, data, store_id);
        if (!item) {
            throw new AppError_1.default("Purchase Order Item not found", 404);
        }
        return item;
    }
    async deletePurchaseOrderItem(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Purchase Order Item ID is required", 400);
        }
        const deleted = await purchaseOrderItem_repository_1.default.delete(id, store_id);
        if (!deleted) {
            throw new AppError_1.default("Purchase Order Item not found", 404);
        }
        return true;
    }
}
exports.default = new PurchaseOrderItemService();
