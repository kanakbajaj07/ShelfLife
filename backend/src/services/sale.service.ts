import saleRepository from "../repositories/sale.repository";
import saleItemRepository from "../repositories/saleItem.repository";
import inventoryRepository from "../repositories/inventory.repository";
import stockMovementRepository from "../repositories/stockMovement.repository";

import {
    CreateSaleData,
    UpdateSaleData,
} from "../models/sale.model";

import AppError from "../utils/AppError";
import { withTransaction } from "../utils/transaction";

export interface CreateSalePayload extends CreateSaleData {
    items: {
        product_id: string;
        quantity: number;
        unit_price: number;
        discount_percent?: number;
    }[];
}

class SaleService {

    async createSale(data: CreateSalePayload) {

        if (!data.store_id) {
            throw new AppError("Store ID is required", 400);
        }

        if (!data.sale_number || data.sale_number.trim() === "") {
            throw new AppError("Sale number is required", 400);
        }

        if (!data.items || data.items.length === 0) {
            throw new AppError("Sale items are required", 400);
        }

        const saleExists = await saleRepository.existsBySaleNumber(
            data.sale_number,
            data.store_id
        );

        if (saleExists) {
            throw new AppError("Sale number already exists", 409);
        }

        for (const item of data.items) {

            if (!item.product_id) {
                throw new AppError("Product ID is required", 400);
            }

            if (!item.quantity || item.quantity <= 0) {
                throw new AppError(
                    "Quantity must be greater than 0",
                    400
                );
            }

            if (item.unit_price !== undefined && item.unit_price !== null && item.unit_price < 0) {
                throw new AppError(
                    "Unit price cannot be negative",
                    400
                );
            }
        }

        return await withTransaction(async (client) => {

            const sale = await saleRepository.create(
                {
                    ...data,
                    subtotal: 0,
                    total_amount: 0,
                },
                client
            );

            let calculatedSubtotal = 0;

            for (const item of data.items) {

                let remainingQuantity = item.quantity;

                const batches =
                    await inventoryRepository.findAvailableBatches(
                        item.product_id,
                        data.store_id
                    );

                if (batches.length === 0) {
                    throw new AppError(
                        `No available inventory for product ${item.product_id}`,
                        400
                    );
                }

                for (const batch of batches) {

                    if (remainingQuantity <= 0) {
                        break;
                    }

                    const quantityToSell = Math.min(
                        remainingQuantity,
                        batch.remaining_quantity
                    );

                    const discountPercent =
                        item.discount_percent ?? 0;

                    const unitPrice = item.unit_price ?? Number(batch.selling_price ?? 0);

                    const grossAmount =
                        quantityToSell * unitPrice;

                    const discountAmount =
                        grossAmount * (discountPercent / 100);

                    const lineTotal =
                        grossAmount - discountAmount;

                    await saleItemRepository.create(
                        {
                            sale_id: sale.id,
                            product_id: item.product_id,
                            inventory_batch_id: batch.id,
                            quantity: quantityToSell,
                            unit_price: unitPrice,
                            discount_percent: discountPercent,
                            total_price: lineTotal,
                        },
                        client
                    );

                    await inventoryRepository.updateRemainingQuantity(
                        batch.id,
                        batch.remaining_quantity - quantityToSell,
                        data.store_id,
                        client
                    );

                    await stockMovementRepository.create(
                        {
                            batch_id: batch.id,
                            movement_type: "SALE",
                            quantity: quantityToSell,
                            reason: "Product sold",
                        },
                        client
                    );

                    calculatedSubtotal += lineTotal;

                    remainingQuantity -= quantityToSell;
                }

                if (remainingQuantity > 0) {
                    throw new AppError(
                        `Insufficient stock for product ${item.product_id}`,
                        400
                    );
                }
            }

            const totalAmount =
                calculatedSubtotal +
                (data.tax_amount ?? 0) -
                (data.discount_amount ?? 0);

            const updatedSale =
                await saleRepository.update(
                    sale.id,
                    {
                        subtotal: calculatedSubtotal,
                        total_amount: totalAmount,
                    },
                    data.store_id,
                    client
                );

            return updatedSale;
        });
    }

    async getAllSales(store_id: string) {

        if (!store_id) {
            throw new AppError(
                "Store ID is required",
                400
            );
        }

        return await saleRepository.findAll(store_id);
    }

    async getSaleById(id: string, store_id: string) {

        if (!id) {
            throw new AppError(
                "Sale ID is required",
                400
            );
        }

        const sale =
            await saleRepository.findById(id, store_id);

        if (!sale) {
            throw new AppError(
                "Sale not found",
                404
            );
        }

        // SaleItems belong to sale, so finding by sale id is secure since we already validated the sale belongs to the store
        const items =
            await saleItemRepository.findAll(id, store_id);

        return {
            ...sale,
            items,
        };
    }

    async updateSale(
        id: string,
        data: UpdateSaleData,
        store_id: string
    ) {

        if (!id) {
            throw new AppError(
                "Sale ID is required",
                400
            );
        }

        const sale =
            await saleRepository.update(
                id,
                data,
                store_id
            );

        if (!sale) {
            throw new AppError(
                "Sale not found",
                404
            );
        }

        return sale;
    }

    async deleteSale(id: string, store_id: string) {

        if (!id) {
            throw new AppError(
                "Sale ID is required",
                400
            );
        }

        const deleted =
            await saleRepository.delete(id, store_id);

        if (!deleted) {
            throw new AppError(
                "Sale not found",
                404
            );
        }

        return true;
    }

}

export default new SaleService();