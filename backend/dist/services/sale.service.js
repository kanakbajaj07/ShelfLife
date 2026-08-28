"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sale_repository_1 = __importDefault(require("../repositories/sale.repository"));
const saleItem_repository_1 = __importDefault(require("../repositories/saleItem.repository"));
const inventory_repository_1 = __importDefault(require("../repositories/inventory.repository"));
const stockMovement_repository_1 = __importDefault(require("../repositories/stockMovement.repository"));
const AppError_1 = __importDefault(require("../utils/AppError"));
const transaction_1 = require("../utils/transaction");
class SaleService {
    async createSale(data) {
        if (!data.store_id) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        if (!data.sale_number || data.sale_number.trim() === "") {
            throw new AppError_1.default("Sale number is required", 400);
        }
        if (!data.items || data.items.length === 0) {
            throw new AppError_1.default("Sale items are required", 400);
        }
        const saleExists = await sale_repository_1.default.existsBySaleNumber(data.sale_number, data.store_id);
        if (saleExists) {
            throw new AppError_1.default("Sale number already exists", 409);
        }
        for (const item of data.items) {
            if (!item.product_id) {
                throw new AppError_1.default("Product ID is required", 400);
            }
            if (!item.quantity || item.quantity <= 0) {
                throw new AppError_1.default("Quantity must be greater than 0", 400);
            }
            if (item.unit_price !== undefined && item.unit_price !== null && item.unit_price < 0) {
                throw new AppError_1.default("Unit price cannot be negative", 400);
            }
        }
        return await (0, transaction_1.withTransaction)(async (client) => {
            const sale = await sale_repository_1.default.create({
                ...data,
                subtotal: 0,
                total_amount: 0,
            }, client);
            let calculatedSubtotal = 0;
            for (const item of data.items) {
                let remainingQuantity = item.quantity;
                const batches = await inventory_repository_1.default.findAvailableBatches(item.product_id, data.store_id);
                if (batches.length === 0) {
                    throw new AppError_1.default(`No available inventory for product ${item.product_id}`, 400);
                }
                for (const batch of batches) {
                    if (remainingQuantity <= 0) {
                        break;
                    }
                    const quantityToSell = Math.min(remainingQuantity, batch.remaining_quantity);
                    const discountPercent = item.discount_percent ?? 0;
                    const unitPrice = item.unit_price ?? Number(batch.selling_price ?? 0);
                    const grossAmount = quantityToSell * unitPrice;
                    const discountAmount = grossAmount * (discountPercent / 100);
                    const lineTotal = grossAmount - discountAmount;
                    await saleItem_repository_1.default.create({
                        sale_id: sale.id,
                        product_id: item.product_id,
                        inventory_batch_id: batch.id,
                        quantity: quantityToSell,
                        unit_price: unitPrice,
                        discount_percent: discountPercent,
                        total_price: lineTotal,
                    }, client);
                    await inventory_repository_1.default.updateRemainingQuantity(batch.id, batch.remaining_quantity - quantityToSell, data.store_id, client);
                    await stockMovement_repository_1.default.create({
                        batch_id: batch.id,
                        movement_type: "SALE",
                        quantity: quantityToSell,
                        reason: "Product sold",
                    }, client);
                    calculatedSubtotal += lineTotal;
                    remainingQuantity -= quantityToSell;
                }
                if (remainingQuantity > 0) {
                    throw new AppError_1.default(`Insufficient stock for product ${item.product_id}`, 400);
                }
            }
            const totalAmount = calculatedSubtotal +
                (data.tax_amount ?? 0) -
                (data.discount_amount ?? 0);
            const updatedSale = await sale_repository_1.default.update(sale.id, {
                subtotal: calculatedSubtotal,
                total_amount: totalAmount,
            }, data.store_id, client);
            return updatedSale;
        });
    }
    async getAllSales(store_id) {
        if (!store_id) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        return await sale_repository_1.default.findAll(store_id);
    }
    async getSaleById(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Sale ID is required", 400);
        }
        const sale = await sale_repository_1.default.findById(id, store_id);
        if (!sale) {
            throw new AppError_1.default("Sale not found", 404);
        }
        // SaleItems belong to sale, so finding by sale id is secure since we already validated the sale belongs to the store
        const items = await saleItem_repository_1.default.findAll(id, store_id);
        return {
            ...sale,
            items,
        };
    }
    async updateSale(id, data, store_id) {
        if (!id) {
            throw new AppError_1.default("Sale ID is required", 400);
        }
        const sale = await sale_repository_1.default.update(id, data, store_id);
        if (!sale) {
            throw new AppError_1.default("Sale not found", 404);
        }
        return sale;
    }
    async deleteSale(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Sale ID is required", 400);
        }
        const deleted = await sale_repository_1.default.delete(id, store_id);
        if (!deleted) {
            throw new AppError_1.default("Sale not found", 404);
        }
        return true;
    }
}
exports.default = new SaleService();
