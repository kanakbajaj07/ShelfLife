"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const purchaseOrder_repository_1 = __importDefault(require("../repositories/purchaseOrder.repository"));
const AppError_1 = __importDefault(require("../utils/AppError"));
const purchaseOrderItem_repository_1 = __importDefault(require("../repositories/purchaseOrderItem.repository"));
const inventory_repository_1 = __importDefault(require("../repositories/inventory.repository"));
const stockMovement_repository_1 = __importDefault(require("../repositories/stockMovement.repository"));
const transaction_1 = require("../utils/transaction");
class PurchaseOrderService {
    async createPurchaseOrder(data) {
        if (!data.store_id) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        if (!data.supplier_id) {
            throw new AppError_1.default("Supplier ID is required", 400);
        }
        if (!data.order_number || data.order_number.trim() === "") {
            throw new AppError_1.default("Order number is required", 400);
        }
        if (!data.order_date) {
            throw new AppError_1.default("Order date is required", 400);
        }
        const exists = await purchaseOrder_repository_1.default.existsByOrderNumber(data.order_number, data.store_id);
        if (exists) {
            throw new AppError_1.default("Order number already exists", 409);
        }
        return await purchaseOrder_repository_1.default.create(data);
    }
    async getAllPurchaseOrders(store_id) {
        if (!store_id) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        return await purchaseOrder_repository_1.default.findAll(store_id);
    }
    async getPurchaseOrderById(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Purchase Order ID is required", 400);
        }
        const order = await purchaseOrder_repository_1.default.findById(id, store_id);
        if (!order) {
            throw new AppError_1.default("Purchase Order not found", 404);
        }
        return order;
    }
    async updatePurchaseOrder(id, data, store_id) {
        if (!id) {
            throw new AppError_1.default("Purchase Order ID is required", 400);
        }
        const order = await purchaseOrder_repository_1.default.update(id, data, store_id);
        if (!order) {
            throw new AppError_1.default("Purchase Order not found", 404);
        }
        return order;
    }
    async deletePurchaseOrder(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Purchase Order ID is required", 400);
        }
        const deleted = await purchaseOrder_repository_1.default.delete(id, store_id);
        if (!deleted) {
            throw new AppError_1.default("Purchase Order not found", 404);
        }
        return true;
    }
    async receivePurchaseOrder(id, data, store_id) {
        if (!id) {
            throw new AppError_1.default("Purchase Order ID is required", 400);
        }
        const purchaseOrder = await purchaseOrder_repository_1.default.findById(id, store_id);
        if (!purchaseOrder) {
            throw new AppError_1.default("Purchase Order not found", 404);
        }
        if (purchaseOrder.status === "RECEIVED") {
            throw new AppError_1.default("Purchase Order already received", 400);
        }
        if (!data.items || data.items.length === 0) {
            throw new AppError_1.default("No received items provided", 400);
        }
        const purchaseOrderItems = await purchaseOrderItem_repository_1.default.findAll(id, store_id);
        if (purchaseOrderItems.length === 0) {
            throw new AppError_1.default("Purchase Order has no items", 400);
        }
        return await (0, transaction_1.withTransaction)(async (client) => {
            for (const receivedItem of data.items) {
                const purchaseItem = purchaseOrderItems.find((item) => item.product_id === receivedItem.product_id);
                if (!purchaseItem) {
                    throw new AppError_1.default(`Product ${receivedItem.product_id} not found in Purchase Order`, 400);
                }
                if (new Date(receivedItem.expiry_date) <=
                    new Date(receivedItem.purchase_date)) {
                    throw new AppError_1.default("Expiry date must be after purchase date", 400);
                }
                const batchExists = await inventory_repository_1.default.existsByBatchNumber(receivedItem.product_id, receivedItem.batch_number, store_id);
                if (batchExists) {
                    throw new AppError_1.default("Batch number already exists", 409);
                }
                const inventoryBatch = await inventory_repository_1.default.create({
                    store_id: purchaseOrder.store_id,
                    product_id: receivedItem.product_id,
                    batch_number: receivedItem.batch_number,
                    manufacturing_date: receivedItem.manufacturing_date ? new Date(receivedItem.manufacturing_date) : undefined,
                    purchase_date: new Date(receivedItem.purchase_date),
                    expiry_date: new Date(receivedItem.expiry_date),
                    initial_quantity: receivedItem.received_quantity,
                    remaining_quantity: receivedItem.received_quantity,
                    buying_price: receivedItem.buying_price,
                    selling_price: receivedItem.selling_price,
                }, client);
                await stockMovement_repository_1.default.create({
                    batch_id: inventoryBatch.id,
                    movement_type: "PURCHASE",
                    quantity: receivedItem.received_quantity,
                    reason: "Purchase Order Received",
                }, client);
            }
            await purchaseOrder_repository_1.default.updateStatus(id, "RECEIVED", store_id, client);
            return await purchaseOrder_repository_1.default.findById(id, store_id);
        });
    }
}
exports.default = new PurchaseOrderService();
