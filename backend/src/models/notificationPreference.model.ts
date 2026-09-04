export interface NotificationPreference {
    id: string;
    user_id: string;
    store_id: string;
    push_enabled: boolean;
    low_stock_alerts: boolean;
    out_of_stock_alerts: boolean;
    expiry_alerts: boolean;
    reorder_alerts: boolean;
    spoilage_alerts: boolean;
    recommendation_alerts: boolean;
    created_at: Date;
    updated_at: Date;
}

export interface UpdatePreferenceDTO {
    push_enabled?: boolean;
    low_stock_alerts?: boolean;
    out_of_stock_alerts?: boolean;
    expiry_alerts?: boolean;
    reorder_alerts?: boolean;
}
