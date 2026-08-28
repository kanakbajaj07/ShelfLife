export interface InventoryBatch {
    id: string;
    store_id: string;
    product_id: string;
    batch_number: string;
    manufacturing_date: Date | null;
    purchase_date: Date;
    expiry_date: Date;
    initial_quantity: number;
    remaining_quantity: number;
    reserved_quantity: number;
    buying_price: number | null;
    selling_price: number | null;
    status: string;
    created_at: Date;
    updated_at: Date;
}

export interface CreateInventoryBatchData {
    store_id: string;
    product_id: string;
    batch_number: string;
    manufacturing_date?: Date | null;
    purchase_date: Date;
    expiry_date: Date;
    initial_quantity: number;
    remaining_quantity: number;
    reserved_quantity?: number;
    buying_price?: number | null;
    selling_price?: number | null;
    status?: string;
}

export interface UpdateInventoryBatchData {
    batch_number?: string;
    manufacturing_date?: Date | null;
    purchase_date?: Date;
    expiry_date?: Date;
    initial_quantity?: number;
    remaining_quantity?: number;
    reserved_quantity?: number;
    buying_price?: number | null;
    selling_price?: number | null;
    status?: string;
}