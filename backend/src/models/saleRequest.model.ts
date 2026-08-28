export interface SaleRequestItem {
    product_id: string;
    quantity: number;
}


export interface CreateSaleRequest {
    store_id: string;
    sale_number: string;
    payment_method: string;
    notes?: string;
    items: SaleRequestItem[];
}