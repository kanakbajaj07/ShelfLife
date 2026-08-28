export interface Product {
    id: string;
    store_id: string;
    supplier_id: string | null;
    category_id: string | null;
    sku: string;
    barcode: string | null;
    name: string;
    description: string | null;
    unit: string;
    reorder_point: number;
    reorder_quantity: number;
    shelf_life_days: number;
    is_perishable: boolean;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}

export interface CreateProductData {
    store_id: string;
    supplier_id?: string | null;
    category_id?: string | null;
    sku: string;
    barcode?: string | null;
    name: string;
    description?: string | null;
    unit: string;
    reorder_point?: number;
    reorder_quantity?: number;
    shelf_life_days: number;
    is_perishable?: boolean;
}

export interface UpdateProductData {
    supplier_id?: string | null;
    category_id?: string | null;
    sku?: string;
    barcode?: string | null;
    name?: string;
    description?: string | null;
    unit?: string;
    reorder_point?: number;
    reorder_quantity?: number;
    shelf_life_days?: number;
    is_perishable?: boolean;
}