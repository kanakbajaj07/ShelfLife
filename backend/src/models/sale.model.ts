export interface Sale {
    id: string;
    store_id: string;
    user_id: string | null;
    sale_number: string;
    sale_date: Date;
    subtotal: number;
    discount_amount: number;
    tax_amount: number;
    total_amount: number;
    payment_method: string | null;
    status: string;
    created_at: Date;
    notes?: string | null;
    updated_at?: Date;
}

export interface CreateSaleData {
    store_id: string;
    user_id?: string | null;
    sale_number: string;
    sale_date?: Date;
    subtotal: number;
    discount_amount?: number;
    tax_amount?: number;
    total_amount: number;
    payment_method?: string | null;
    status?: string;
    notes?: string | null;
}

export interface UpdateSaleData {
    subtotal?: number;
    discount_amount?: number;
    tax_amount?: number;
    total_amount?: number;
    payment_method?: string | null;
    status?: string;
    notes?: string | null;
}