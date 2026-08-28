export interface Supplier {
    id: string;
    store_id: string;
    name: string;
    contact_name: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
    lead_time_days: number;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
}

export interface CreateSupplierData {
    store_id: string;
    name: string;
    contact_name?: string | null;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    lead_time_days?: number;
}

export interface UpdateSupplierData {
    name?: string;
    contact_name?: string | null;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    lead_time_days?: number;
}