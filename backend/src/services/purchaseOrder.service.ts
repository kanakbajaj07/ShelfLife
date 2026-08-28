import purchaseOrderRepository from "../repositories/purchaseOrder.repository";
import AppError from "../utils/AppError";
import {
    CreatePurchaseOrderData,
    UpdatePurchaseOrderData,
} from "../models/purchaseOrder.model";
import purchaseOrderItemRepository from "../repositories/purchaseOrderItem.repository";
import inventoryRepository from "../repositories/inventory.repository";
import stockMovementRepository from "../repositories/stockMovement.repository";
import {
    ReceivePurchaseOrderData,
    ReceivePurchaseOrderItem,
} from "../models/receivePurchaseOrder.model";
import { withTransaction } from "../utils/transaction";
class PurchaseOrderService {

    async createPurchaseOrder(data: CreatePurchaseOrderData) {

        if (!data.store_id) {
            throw new AppError("Store ID is required", 400);
        }

        if (!data.supplier_id) {
            throw new AppError("Supplier ID is required", 400);
        }

        if (!data.order_number || data.order_number.trim() === "") {
            throw new AppError("Order number is required", 400);
        }

        if (!data.order_date) {
            throw new AppError("Order date is required", 400);
        }

        const exists = await purchaseOrderRepository.existsByOrderNumber(
            data.order_number,
            data.store_id
        );

        if (exists) {
            throw new AppError("Order number already exists", 409);
        }

        return await purchaseOrderRepository.create(data);
    }

    async getAllPurchaseOrders(store_id: string) {

        if (!store_id) {
            throw new AppError("Store ID is required", 400);
        }

        return await purchaseOrderRepository.findAll(store_id);
    }

    async getPurchaseOrderById(id: string, store_id: string) {

        if (!id) {
            throw new AppError("Purchase Order ID is required", 400);
        }

        const order = await purchaseOrderRepository.findById(id, store_id);

        if (!order) {
            throw new AppError("Purchase Order not found", 404);
        }

        return order;
    }

    async updatePurchaseOrder(
        id: string,
        data: UpdatePurchaseOrderData,
        store_id: string
    ) {

        if (!id) {
            throw new AppError("Purchase Order ID is required", 400);
        }

        const order = await purchaseOrderRepository.update(id, data, store_id);

        if (!order) {
            throw new AppError("Purchase Order not found", 404);
        }

        return order;
    }

    async deletePurchaseOrder(id: string, store_id: string) {

        if (!id) {
            throw new AppError("Purchase Order ID is required", 400);
        }

        const deleted = await purchaseOrderRepository.delete(id, store_id);

        if (!deleted) {
            throw new AppError("Purchase Order not found", 404);
        }

        return true;
    }

async receivePurchaseOrder(
    id: string,
    data: ReceivePurchaseOrderData,
    store_id: string
) {

    if (!id) {
        throw new AppError("Purchase Order ID is required", 400);
    }

    const purchaseOrder = await purchaseOrderRepository.findById(id, store_id);

    if (!purchaseOrder) {
        throw new AppError("Purchase Order not found", 404);
    }

    if (purchaseOrder.status === "RECEIVED") {
        throw new AppError("Purchase Order already received", 400);
    }

    if (!data.items || data.items.length === 0) {
        throw new AppError("No received items provided", 400);
    }

    const purchaseOrderItems =
        await purchaseOrderItemRepository.findAll(id, store_id);

    if (purchaseOrderItems.length === 0) {
        throw new AppError("Purchase Order has no items", 400);
    }

    return await withTransaction(async (client) => {

        for (const receivedItem of data.items) {

            const purchaseItem = purchaseOrderItems.find(
                (item) => item.product_id === receivedItem.product_id
            );

            if (!purchaseItem) {
                throw new AppError(
                    `Product ${receivedItem.product_id} not found in Purchase Order`,
                    400
                );
            }

            if (
                new Date(receivedItem.expiry_date) <=
                new Date(receivedItem.purchase_date)
            ) {
                throw new AppError(
                    "Expiry date must be after purchase date",
                    400
                );
            }

            const batchExists =
                await inventoryRepository.existsByBatchNumber(
                    receivedItem.product_id,
                    receivedItem.batch_number,
                    store_id
                );

            if (batchExists) {
                throw new AppError(
                    "Batch number already exists",
                    409
                );
            }

            const inventoryBatch =
                await inventoryRepository.create(
                    {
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
                    },
                    client
                );

            await stockMovementRepository.create(
                {
                    batch_id: inventoryBatch.id,
                    movement_type: "PURCHASE",
                    quantity: receivedItem.received_quantity,
                    reason: "Purchase Order Received",
                },
                client
            );
        }

        await purchaseOrderRepository.updateStatus(
            id,
            "RECEIVED",
            store_id,
            client
        );

        return await purchaseOrderRepository.findById(id, store_id);
    });
}
}


export default new PurchaseOrderService();