import apiClient from "./apiClient";

export interface NotificationPreferences {
    push_enabled: boolean;
    low_stock_alerts: boolean;
    out_of_stock_alerts: boolean;
    expiry_alerts: boolean;
    reorder_alerts: boolean;
}

export const notificationPreferenceApi = {
    getPreferences: async (): Promise<{ success: boolean; data: NotificationPreferences }> => {
        const response = await apiClient.get("/notification-preferences");
        return response.data;
    },

    updatePreferences: async (preferences: NotificationPreferences): Promise<{ success: boolean; message: string; data: NotificationPreferences }> => {
        const response = await apiClient.put("/notification-preferences", preferences);
        return response.data;
    }
};
