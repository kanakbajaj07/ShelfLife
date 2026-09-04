export interface PushSubscriptionModel {
    id: string;
    user_id: string;
    store_id: string;
    endpoint: string;
    p256dh: string;
    auth: string;
    created_at: Date;
    updated_at: Date;
}

export interface CreatePushSubscriptionDTO {
    user_id: string;
    store_id: string;
    endpoint: string;
    p256dh: string;
    auth: string;
}
