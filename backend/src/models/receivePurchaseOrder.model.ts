export interface ReceivePurchaseOrderItem {
    product_id: string;
    batch_number: string;
    received_quantity: number;
    manufacturing_date?: string;
    purchase_date: string;
    expiry_date: string;
    buying_price?: number;
    selling_price?: number;
}

export interface ReceivePurchaseOrderData {
    items: ReceivePurchaseOrderItem[];
}