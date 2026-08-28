"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const stockMovement_repository_1 = __importDefault(require("../repositories/stockMovement.repository"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class StockMovementService {
    async createStockMovement(data) {
        if (!data.batch_id) {
            throw new AppError_1.default("Batch ID is required", 400);
        }
        if (!data.movement_type || data.movement_type.trim() === "") {
            throw new AppError_1.default("Movement type is required", 400);
        }
        if (!data.quantity || data.quantity <= 0) {
            throw new AppError_1.default("Quantity must be greater than 0", 400);
        }
        // Since StockMovementData does not contain store_id by default in type, we need to pass it or verify it.
        // data must have store_id injected by the controller
        if (!data.store_id) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        const store_id = data.store_id;
        // Verify batch belongs to store_id
        const inventoryRepository = require("../repositories/inventory.repository").default;
        const batch = await inventoryRepository.findById(data.batch_id, store_id);
        if (!batch) {
            throw new AppError_1.default("Batch not found for this store", 404);
        }
        return await stockMovement_repository_1.default.create(data);
    }
    async getAllStockMovements(batch_id, store_id) {
        if (!batch_id) {
            throw new AppError_1.default("Batch ID is required", 400);
        }
        return await stockMovement_repository_1.default.findAll(batch_id, store_id);
    }
    async getStockMovementById(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Stock Movement ID is required", 400);
        }
        const movement = await stockMovement_repository_1.default.findById(id, store_id);
        if (!movement) {
            throw new AppError_1.default("Stock Movement not found", 404);
        }
        return movement;
    }
    async updateStockMovement(id, data, store_id) {
        if (!id) {
            throw new AppError_1.default("Stock Movement ID is required", 400);
        }
        const movement = await stockMovement_repository_1.default.update(id, data, store_id);
        if (!movement) {
            throw new AppError_1.default("Stock Movement not found", 404);
        }
        return movement;
    }
    async deleteStockMovement(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Stock Movement ID is required", 400);
        }
        const deleted = await stockMovement_repository_1.default.delete(id, store_id);
        if (!deleted) {
            throw new AppError_1.default("Stock Movement not found", 404);
        }
        return true;
    }
}
exports.default = new StockMovementService();
