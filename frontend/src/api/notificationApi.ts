import apiClient from "./apiClient";
import type {
    AppNotification,
    PaginatedNotifications,
    UnreadCountResponse
} from "../types/notification";

export const notificationApi = {
    getNotifications: async (page = 1, limit = 20): Promise<PaginatedNotifications> => {
        const response = await apiClient.get(`/notifications?page=${page}&limit=${limit}`);
        return response.data;
    },

    getUnreadCount: async (): Promise<UnreadCountResponse> => {
        const response = await apiClient.get("/notifications/unread-count");
        return response.data;
    },

    markAsRead: async (id: string): Promise<{ success: boolean; data: AppNotification }> => {
        const response = await apiClient.patch(`/notifications/${id}/read`);
        return response.data;
    },

    markAllAsRead: async (): Promise<{ success: boolean; data: { updated_count: number } }> => {
        const response = await apiClient.patch("/notifications/read-all");
        return response.data;
    },

    getNotificationById: async (id: string): Promise<{ success: boolean; data: AppNotification }> => {
        const response = await apiClient.get(`/notifications/${id}`);
        return response.data;
    },

    getVapidPublicKey: async (): Promise<{ publicKey: string }> => {
        const response = await apiClient.get("/notifications/push/vapid-public-key");
        return response.data;
    },

    subscribeToPush: async (subscription: PushSubscription): Promise<{ message: string }> => {
        const response = await apiClient.post("/notifications/push/subscribe", { subscription });
        return response.data;
    },

    unsubscribeFromPush: async (endpoint: string): Promise<{ message: string }> => {
        const response = await apiClient.post("/notifications/push/unsubscribe", { endpoint });
        return response.data;
    },

    testPush: async (): Promise<{ message: string }> => {
        const response = await apiClient.post("/notifications/push/test-push");
        return response.data;
    }
};
