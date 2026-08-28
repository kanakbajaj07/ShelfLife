"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const waste_repository_1 = __importDefault(require("../repositories/waste.repository"));
const inventory_repository_1 = __importDefault(require("../repositories/inventory.repository"));
const stockMovement_repository_1 = __importDefault(require("../repositories/stockMovement.repository"));
const AppError_1 = __importDefault(require("../utils/AppError"));
const transaction_1 = require("../utils/transaction");
class WasteService {
    async createWasteRecord(data) {
        if (!data.store_id) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        if (!data.batch_id) {
            throw new AppError_1.default("Batch ID is required", 400);
        }
        if (!data.reason || data.reason.trim() === "") {
            throw new AppError_1.default("Reason is required", 400);
        }
        if (!data.quantity || data.quantity <= 0) {
            throw new AppError_1.default("Quantity must be greater than 0", 400);
        }
        const batch = await inventory_repository_1.default.findById(data.batch_id, data.store_id);
        if (!batch) {
            throw new AppError_1.default("Inventory batch not found or does not belong to this store", 404);
        }
        if (batch.remaining_quantity < data.quantity) {
            throw new AppError_1.default("Waste quantity cannot exceed remaining quantity", 400);
        }
        return await (0, transaction_1.withTransaction)(async (client) => {
            const waste = await waste_repository_1.default.create(data, client);
            await inventory_repository_1.default.updateRemainingQuantity(batch.id, batch.remaining_quantity - data.quantity, data.store_id, client);
            await stockMovement_repository_1.default.create({
                batch_id: batch.id,
                movement_type: "WASTE",
                quantity: data.quantity,
                reason: data.reason,
            }, client);
            return waste;
        });
    }
    async getAllWasteRecords(store_id) {
        if (!store_id) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        return await waste_repository_1.default.findAll(store_id);
    }
    async getWasteRecordById(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Waste Record ID is required", 400);
        }
        const waste = await waste_repository_1.default.findById(id, store_id);
        if (!waste) {
            throw new AppError_1.default("Waste Record not found", 404);
        }
        return waste;
    }
    async updateWasteRecord(id, data, store_id) {
        if (!id) {
            throw new AppError_1.default("Waste Record ID is required", 400);
        }
        const waste = await waste_repository_1.default.update(id, data, store_id);
        if (!waste) {
            throw new AppError_1.default("Waste Record not found", 404);
        }
        return waste;
    }
    async deleteWasteRecord(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Waste Record ID is required", 400);
        }
        const deleted = await waste_repository_1.default.delete(id, store_id);
        if (!deleted) {
            throw new AppError_1.default("Waste Record not found", 404);
        }
        return true;
    }
}
exports.default = new WasteService();
