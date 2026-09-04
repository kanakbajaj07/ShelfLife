export enum NotificationType {
    LOW_STOCK = "LOW_STOCK",
    OUT_OF_STOCK = "OUT_OF_STOCK",
    EXPIRING_SOON = "EXPIRING_SOON",
    REORDER_REQUIRED = "REORDER_REQUIRED",
    PURCHASE = "PURCHASE",
    ORDER = "ORDER",
    WASTE = "WASTE",
    TEAM = "TEAM",
    SYSTEM = "SYSTEM"
}

export enum NotificationPriority {
    CRITICAL = "CRITICAL",
    IMPORTANT = "IMPORTANT",
    NORMAL = "NORMAL"
}

export interface Notification {
    id: string;
    user_id: string;
    store_id: string;
    title: string;
    message: string;
    type: string;
    priority?: string;
    reference_id?: string;
    reference_type?: string;
    is_read: boolean;
    sms_sent: boolean;
    sms_sent_at?: string;
    email_sent: boolean;
    email_sent_at?: string;
    created_at: string;
    updated_at: string;
}

export interface CreateNotificationData {
    user_id: string;
    store_id: string;
    title: string;
    message: string;
    type: string;
    priority?: string;
    reference_id?: string;
    reference_type?: string;
}
