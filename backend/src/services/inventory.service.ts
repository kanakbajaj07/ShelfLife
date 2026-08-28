import inventoryRepository from "../repositories/inventory.repository";
import AppError from "../utils/AppError";
import {
    CreateInventoryBatchData,
    UpdateInventoryBatchData,
} from "../models/inventory.model";

class InventoryService {

    async createBatch(data: CreateInventoryBatchData) {

        if (!data.store_id) {
            throw new AppError("Store ID is required", 400);
        }

        if (!data.product_id) {
            throw new AppError("Product ID is required", 400);
        }

        if (!data.batch_number) {
            throw new AppError("Batch number is required", 400);
        }

        if (!data.purchase_date) {
            throw new AppError("Purchase date is required", 400);
        }

        if (!data.expiry_date) {
            throw new AppError("Expiry date is required", 400);
        }

        if (data.initial_quantity <= 0) {
            throw new AppError("Initial quantity must be greater than 0", 400);
        }

        if (data.remaining_quantity > data.initial_quantity) {
            throw new AppError(
                "Remaining quantity cannot exceed initial quantity",
                400
            );
        }

        const batchExists = await inventoryRepository.existsByBatchNumber(
            data.product_id,
            data.batch_number,
            data.store_id
        );

        if (batchExists) {
            throw new AppError("Batch number already exists", 409);
        }

        return await inventoryRepository.create(data);
    }
    async getAllBatches(store_id: string) {

        if (!store_id) {
            throw new AppError("Store ID is required", 400);
        }

        return await inventoryRepository.findAll(store_id);
    }

    async getBatchById(id: string, store_id: string) {

        if (!id) {
            throw new AppError("Batch ID is required", 400);
        }

        const batch = await inventoryRepository.findById(id, store_id);

        if (!batch) {
            throw new AppError("Inventory batch not found", 404);
        }

        return batch;
    }

    async updateBatch(
        id: string,
        data: UpdateInventoryBatchData,
        store_id: string
    ) {

        if (!id) {
            throw new AppError("Batch ID is required", 400);
        }

        const batch = await inventoryRepository.update(id, data, store_id);

        if (!batch) {
            throw new AppError("Inventory batch not found", 404);
        }

        return batch;
    }

    async deleteBatch(id: string, store_id: string) {

        if (!id) {
            throw new AppError("Batch ID is required", 400);
        }

        const deleted = await inventoryRepository.delete(id, store_id);

        if (!deleted) {
            throw new AppError("Inventory batch not found", 404);
        }

        return true;
    }

    async getExpiringSoon(storeId: string) {

        if (!storeId) {
            throw new AppError("Store ID is required", 400);
        }

        return await inventoryRepository.getExpiringSoon(
            storeId
        );

    }

}
export default new InventoryService();