import wasteRepository from "../repositories/waste.repository";
import inventoryRepository from "../repositories/inventory.repository";
import stockMovementRepository from "../repositories/stockMovement.repository";
import {
    CreateWasteRecordData,
    UpdateWasteRecordData,
} from "../models/waste.model";
import AppError from "../utils/AppError";
import { withTransaction } from "../utils/transaction";

class WasteService {

    async createWasteRecord(data: CreateWasteRecordData) {

        if (!data.store_id) {
            throw new AppError("Store ID is required", 400);
        }

        if (!data.batch_id) {
            throw new AppError("Batch ID is required", 400);
        }

        if (!data.reason || data.reason.trim() === "") {
            throw new AppError("Reason is required", 400);
        }

        if (!data.quantity || data.quantity <= 0) {
            throw new AppError("Quantity must be greater than 0", 400);
        }

        const batch = await inventoryRepository.findById(data.batch_id, data.store_id);

        if (!batch) {
            throw new AppError("Inventory batch not found or does not belong to this store", 404);
        }

        if (batch.remaining_quantity < data.quantity) {
            throw new AppError(
                "Waste quantity cannot exceed remaining quantity",
                400
            );
        }

        return await withTransaction(async (client) => {

            const waste = await wasteRepository.create(data, client);

            await inventoryRepository.updateRemainingQuantity(
                batch.id,
                batch.remaining_quantity - data.quantity,
                data.store_id,
                client
            );

            await stockMovementRepository.create(
                {
                    batch_id: batch.id,
                    movement_type: "WASTE",
                    quantity: data.quantity,
                    reason: data.reason,
                },
                client
            );

            return waste;
        });
    }

    async getAllWasteRecords(store_id: string) {

        if (!store_id) {
            throw new AppError("Store ID is required", 400);
        }

        return await wasteRepository.findAll(store_id);
    }

    async getWasteRecordById(id: string, store_id: string) {

        if (!id) {
            throw new AppError("Waste Record ID is required", 400);
        }

        const waste = await wasteRepository.findById(id, store_id);

        if (!waste) {
            throw new AppError("Waste Record not found", 404);
        }

        return waste;
    }

    async updateWasteRecord(
        id: string,
        data: UpdateWasteRecordData,
        store_id: string
    ) {

        if (!id) {
            throw new AppError("Waste Record ID is required", 400);
        }

        const waste = await wasteRepository.update(id, data, store_id);

        if (!waste) {
            throw new AppError("Waste Record not found", 404);
        }

        return waste;
    }

    async deleteWasteRecord(id: string, store_id: string) {

        if (!id) {
            throw new AppError("Waste Record ID is required", 400);
        }

        const deleted = await wasteRepository.delete(id, store_id);

        if (!deleted) {
            throw new AppError("Waste Record not found", 404);
        }

        return true;
    }

}

export default new WasteService();