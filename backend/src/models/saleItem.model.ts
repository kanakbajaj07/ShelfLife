export interface SaleItem {
    id: string;
    sale_id: string;
    inventory_batch_id: string | null;
    product_id: string;
    quantity: number;
    unit_price: number;
    discount_percent: number;
    total_price: number;
    created_at: Date;
}

export interface CreateSaleItemData {
    sale_id: string;
    inventory_batch_id?: string | null;
    product_id: string;
    quantity: number;
    unit_price: number;
    discount_percent?: number;
    total_price: number;
}

export interface UpdateSaleItemData {
    quantity?: number;
    unit_price?: number;
    discount_percent?: number;
    total_price?: number;
}