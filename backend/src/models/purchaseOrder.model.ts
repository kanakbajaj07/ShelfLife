export interface PurchaseOrder {
    id: string;
    store_id: string;
    supplier_id: string;
    order_number: string;
    order_date: Date;
    expected_delivery_date: Date | null;
    status: string;
    total_amount: number | null;
    received_quantity: number | null;
    notes: string | null;
    created_at: Date;
    updated_at: Date;
}

export interface CreatePurchaseOrderData {
    store_id: string;
    supplier_id: string;
    order_number: string;
    order_date: Date;
    expected_delivery_date?: Date | null;
    status?: string;
    total_amount?: number | null;
    notes?: string | null;
}

export interface UpdatePurchaseOrderData {
    supplier_id?: string;
    order_number?: string;
    order_date?: Date;
    expected_delivery_date?: Date | null;
    status?: string;
    total_amount?: number | null;
    notes?: string | null;
}