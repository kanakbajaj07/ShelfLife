"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const inventory_repository_1 = __importDefault(require("../repositories/inventory.repository"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class InventoryService {
    async createBatch(data) {
        if (!data.store_id) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        if (!data.product_id) {
            throw new AppError_1.default("Product ID is required", 400);
        }
        if (!data.batch_number) {
            throw new AppError_1.default("Batch number is required", 400);
        }
        if (!data.purchase_date) {
            throw new AppError_1.default("Purchase date is required", 400);
        }
        if (!data.expiry_date) {
            throw new AppError_1.default("Expiry date is required", 400);
        }
        if (data.initial_quantity <= 0) {
            throw new AppError_1.default("Initial quantity must be greater than 0", 400);
        }
        if (data.remaining_quantity > data.initial_quantity) {
            throw new AppError_1.default("Remaining quantity cannot exceed initial quantity", 400);
        }
        const batchExists = await inventory_repository_1.default.existsByBatchNumber(data.product_id, data.batch_number, data.store_id);
        if (batchExists) {
            throw new AppError_1.default("Batch number already exists", 409);
        }
        return await inventory_repository_1.default.create(data);
    }
    async getAllBatches(store_id) {
        if (!store_id) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        return await inventory_repository_1.default.findAll(store_id);
    }
    async getBatchById(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Batch ID is required", 400);
        }
        const batch = await inventory_repository_1.default.findById(id, store_id);
        if (!batch) {
            throw new AppError_1.default("Inventory batch not found", 404);
        }
        return batch;
    }
    async updateBatch(id, data, store_id) {
        if (!id) {
            throw new AppError_1.default("Batch ID is required", 400);
        }
        const batch = await inventory_repository_1.default.update(id, data, store_id);
        if (!batch) {
            throw new AppError_1.default("Inventory batch not found", 404);
        }
        return batch;
    }
    async deleteBatch(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Batch ID is required", 400);
        }
        const deleted = await inventory_repository_1.default.delete(id, store_id);
        if (!deleted) {
            throw new AppError_1.default("Inventory batch not found", 404);
        }
        return true;
    }
    async getExpiringSoon(storeId) {
        if (!storeId) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        return await inventory_repository_1.default.getExpiringSoon(storeId);
    }
}
exports.default = new InventoryService();
