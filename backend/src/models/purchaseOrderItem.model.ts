export interface PurchaseOrderItem {
    id: string;
    purchase_order_id: string;
    product_id: string;
    quantity: number;
    unit_price: number | null;
    total_price: number | null;
}

export interface CreatePurchaseOrderItemData {
    purchase_order_id: string;
    product_id: string;
    quantity: number;
    unit_price?: number | null;
    total_price?: number | null;
}

export interface UpdatePurchaseOrderItemData {
    quantity?: number;
    unit_price?: number | null;
    total_price?: number | null;
}