export type NotificationType =
    | "LOW_STOCK"
    | "OUT_OF_STOCK"
    | "EXPIRING_SOON"
    | "REORDER_REQUIRED"
    | "PURCHASE"
    | "ORDER"
    | "WASTE"
    | "TEAM"
    | "SYSTEM";

export type NotificationPriority = "CRITICAL" | "IMPORTANT" | "NORMAL";

export interface AppNotification {
    id: string;
    user_id: string;
    store_id: string;
    title: string;
    message: string;
    type: NotificationType;
    priority?: NotificationPriority;
    reference_id?: string;
    reference_type?: string;
    is_read: boolean;
    sms_sent: boolean;
    sms_sent_at?: string;
    created_at: string;
    updated_at: string;
}

export interface PaginatedNotifications {
    success: boolean;
    count: number;
    page: number;
    limit: number;
    data: AppNotification[];
}

export interface UnreadCountResponse {
    success: boolean;
    data: {
        count: number;
    };
}
