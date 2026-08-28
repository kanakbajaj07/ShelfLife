export interface StockMovement {
    id: string;
    batch_id: string;
    movement_type: string;
    quantity: number;
    reason: string | null;
    created_at: Date;
}

export interface CreateStockMovementData {
    batch_id: string;
    movement_type: string;
    quantity: number;
    reason?: string | null;
}

export interface UpdateStockMovementData {
    movement_type?: string;
    quantity?: number;
    reason?: string | null;
}