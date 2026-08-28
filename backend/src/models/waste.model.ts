export interface WasteRecord {
    id: string;
    store_id: string;
    inventory_batch_id: string;
    product_id: string;
    quantity: number;
    reason: string;
    waste_value: number;
    created_at: Date;
}

export interface CreateWasteRecordData {
    store_id: string;
    batch_id: string;
    quantity: number;
    reason: string;
    cost_loss?: number | null;
    notes?: string | null;
    disposed_at?: Date;
}

export interface UpdateWasteRecordData {
    quantity?: number;
    reason?: string;
    cost_loss?: number | null;
    notes?: string | null;
    disposed_at?: Date;
}