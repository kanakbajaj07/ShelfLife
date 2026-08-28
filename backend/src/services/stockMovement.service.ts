import stockMovementRepository from "../repositories/stockMovement.repository";
import AppError from "../utils/AppError";
import {
    CreateStockMovementData,
    UpdateStockMovementData,
} from "../models/stockMovement.model";

class StockMovementService {

    async createStockMovement(data: CreateStockMovementData) {

    if (!data.batch_id) {
        throw new AppError("Batch ID is required", 400);
    }

    if (!data.movement_type || data.movement_type.trim() === "") {
        throw new AppError("Movement type is required", 400);
    }

    if (!data.quantity || data.quantity <= 0) {
        throw new AppError("Quantity must be greater than 0", 400);
    }

    // Since StockMovementData does not contain store_id by default in type, we need to pass it or verify it.
    // data must have store_id injected by the controller
    if (!(data as any).store_id) {
        throw new AppError("Store ID is required", 400);
    }
    const store_id = (data as any).store_id;

    // Verify batch belongs to store_id
    const inventoryRepository = require("../repositories/inventory.repository").default;
    const batch = await inventoryRepository.findById(data.batch_id, store_id);
    if (!batch) {
        throw new AppError("Batch not found for this store", 404);
    }

    return await stockMovementRepository.create(data);
}

async getAllStockMovements(batch_id: string, store_id: string) {

    if (!batch_id) {
        throw new AppError("Batch ID is required", 400);
    }

    return await stockMovementRepository.findAll(batch_id, store_id);
}

async getStockMovementById(id: string, store_id: string) {

    if (!id) {
        throw new AppError("Stock Movement ID is required", 400);
    }

    const movement = await stockMovementRepository.findById(id, store_id);

    if (!movement) {
        throw new AppError("Stock Movement not found", 404);
    }

    return movement;
}

async updateStockMovement(
    id: string,
    data: UpdateStockMovementData,
    store_id: string
) {

    if (!id) {
        throw new AppError("Stock Movement ID is required", 400);
    }

    const movement = await stockMovementRepository.update(id, data, store_id);

    if (!movement) {
        throw new AppError("Stock Movement not found", 404);
    }

    return movement;
}

async deleteStockMovement(id: string, store_id: string) {

    if (!id) {
        throw new AppError("Stock Movement ID is required", 400);
    }

    const deleted = await stockMovementRepository.delete(id, store_id);

    if (!deleted) {
        throw new AppError("Stock Movement not found", 404);
    }

    return true;
}

}
export default new StockMovementService();