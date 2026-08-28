import purchaseOrderItemRepository from "../repositories/purchaseOrderItem.repository";
import AppError from "../utils/AppError";
import {
    CreatePurchaseOrderItemData,
    UpdatePurchaseOrderItemData,
} from "../models/purchaseOrderItem.model";

class PurchaseOrderItemService {

    async createPurchaseOrderItem(data: CreatePurchaseOrderItemData) {

    if (!data.purchase_order_id) {
        throw new AppError("Purchase Order ID is required", 400);
    }

    if (!data.product_id) {
        throw new AppError("Product ID is required", 400);
    }

    if (!data.quantity || data.quantity <= 0) {
        throw new AppError("Quantity must be greater than 0", 400);
    }

    // Verify purchase order belongs to store
    if (!(data as any).store_id) {
        throw new AppError("Store ID is required", 400);
    }
    const store_id = (data as any).store_id;

    const purchaseOrderRepository = require("../repositories/purchaseOrder.repository").default;
    const po = await purchaseOrderRepository.findById(data.purchase_order_id, store_id);
    if (!po) {
        throw new AppError("Purchase order not found for this store", 404);
    }

    return await purchaseOrderItemRepository.create(data);
}

async getAllPurchaseOrderItems(purchase_order_id: string, store_id: string) {

    if (!purchase_order_id) {
        throw new AppError("Purchase Order ID is required", 400);
    }

    return await purchaseOrderItemRepository.findAll(purchase_order_id, store_id);
}

async getPurchaseOrderItemById(id: string, store_id: string) {

    if (!id) {
        throw new AppError("Purchase Order Item ID is required", 400);
    }

    const item = await purchaseOrderItemRepository.findById(id, store_id);

    if (!item) {
        throw new AppError("Purchase Order Item not found", 404);
    }

    return item;
}

async updatePurchaseOrderItem(
    id: string,
    data: UpdatePurchaseOrderItemData,
    store_id: string
) {

    if (!id) {
        throw new AppError("Purchase Order Item ID is required", 400);
    }

    const item = await purchaseOrderItemRepository.update(id, data, store_id);

    if (!item) {
        throw new AppError("Purchase Order Item not found", 404);
    }

    return item;
}

async deletePurchaseOrderItem(id: string, store_id: string) {

    if (!id) {
        throw new AppError("Purchase Order Item ID is required", 400);
    }

    const deleted = await purchaseOrderItemRepository.delete(id, store_id);

    if (!deleted) {
        throw new AppError("Purchase Order Item not found", 404);
    }

    return true;
}

}
export default new PurchaseOrderItemService();