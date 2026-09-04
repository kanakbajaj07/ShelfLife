import notificationRepository from "../repositories/notification.repository";
import userRepository from "../repositories/user.repository";
import AppError from "../utils/AppError";
import { CreateNotificationData, Notification } from "../models/notification.model";
import { User } from "../models/user.model";
import pushNotificationService from "./pushNotification.service";
import notificationPreferenceRepository from "../repositories/notificationPreference.repository";

class NotificationService {
    
    // Internal helper to validate user and store
    private validateUserAndStore(user: User) {
        if (!user) {
            throw new AppError("User not found", 401);
        }
        if (!user.is_active) {
            throw new AppError("User account is inactive", 403);
        }
        if (!user.store_id) {
            throw new AppError("User is not associated with any store", 403);
        }
    }

    async createNotification(user: User, data: Partial<CreateNotificationData>): Promise<Notification> {
        this.validateUserAndStore(user);
        
        if (!data.title || data.title.trim() === "") {
            throw new AppError("Title is required", 400);
        }
        if (!data.message || data.message.trim() === "") {
            throw new AppError("Message is required", 400);
        }
        if (!data.type || data.type.trim() === "") {
            throw new AppError("Type is required", 400);
        }

        const createData: CreateNotificationData = {
            user_id: user.id,
            store_id: user.store_id!,
            title: data.title,
            message: data.message,
            type: data.type,
            priority: data.priority,
            reference_id: data.reference_id,
            reference_type: data.reference_type
        };

        const notification = await notificationRepository.create(createData);

        // Asynchronously process Push Notifications so we don't block the critical path
        void this.processNotificationForPush(notification, user.store_id!);

        return notification;
    }

    private getNotificationRoute(notification: Notification): string {
        if (!notification.reference_type || !notification.reference_id) {
            return '/dashboard/notifications';
        }

        switch (notification.type) {
            case "LOW_STOCK":
            case "OUT_OF_STOCK":
                return `/inventory`;
            case "EXPIRING_SOON":
                return `/products`;
            case "REORDER_REQUIRED":
            case "PURCHASE":
                return `/purchase-orders/${notification.reference_id}`;
            case "ORDER":
                return `/sales/${notification.reference_id}`;
            case "WASTE":
                return `/waste`;
            case "TEAM":
                return `/team`;
            default:
                return '/dashboard/notifications';
        }
    }

    private async processNotificationForPush(notification: Notification, store_id: string) {
        try {
            // Identify Owners for this store to receive critical alerts
            const owners = await userRepository.findOwnersByStoreId(store_id);
            if (!owners || owners.length === 0) {
                console.log(`[Push] No owners found for store ${store_id}. Skipping push.`);
                return;
            }

            // For each Owner, check preferences and send Push Notification
            for (const owner of owners) {
                // Get preference for this specific owner and store
                let prefsRecord = await notificationPreferenceRepository.getPreferences(owner.id, store_id);
                let prefs = prefsRecord || {
                    low_stock_alerts: true,
                    out_of_stock_alerts: true,
                    expiry_alerts: true,
                    reorder_alerts: false,
                    push_enabled: true
                };

                // Check general push preference
                if (!prefs.push_enabled) {
                    continue;
                }

                // Check specific alert preference map
                let isEnabled = true; // default to true for general notifications
                if (notification.type === 'LOW_STOCK') isEnabled = prefs.low_stock_alerts;
                else if (notification.type === 'OUT_OF_STOCK') isEnabled = prefs.out_of_stock_alerts;
                else if (notification.type === 'EXPIRING_SOON') isEnabled = prefs.expiry_alerts;
                else if (notification.type === 'REORDER_REQUIRED') isEnabled = prefs.reorder_alerts;

                if (!isEnabled) {
                    console.log(`[Push] Owner ${owner.id} has disabled alerts for ${notification.type}. Skipping push.`);
                    continue;
                }

                // Append store context if not already in the message (to handle multi-store context)
                const title = `ShelfLife Alert`;
                let body = notification.message || "You have a new notification.";

                const clickUrl = this.getNotificationRoute(notification);

                console.log(`[Push] Attempting to send push to User ${owner.id} for Store ${store_id}. (Type: ${notification.type})`);
                await pushNotificationService.sendPushToUser(
                    owner.id,
                    store_id,
                    title,
                    body,
                    clickUrl
                );
            }

        } catch (error: any) {
            console.error("[NotificationService] Error processing Push notification:", error.message);
        }
    }



    async getUserNotifications(user: User, page: number = 1, limit: number = 20): Promise<Notification[]> {
        this.validateUserAndStore(user);
        
        if (page < 1) page = 1;
        if (limit < 1 || limit > 100) limit = 20;
        const offset = (page - 1) * limit;

        return await notificationRepository.findByUser(user.id, user.store_id!, limit, offset);
    }

    async getUnreadCount(user: User): Promise<number> {
        this.validateUserAndStore(user);
        return await notificationRepository.countUnread(user.id, user.store_id!);
    }

    async getNotificationById(user: User, id: string): Promise<Notification> {
        this.validateUserAndStore(user);
        
        if (!id) {
            throw new AppError("Notification ID is required", 400);
        }

        const notification = await notificationRepository.findById(id, user.id, user.store_id!);
        if (!notification) {
            throw new AppError("Notification not found", 404);
        }

        return notification;
    }

    async markNotificationAsRead(user: User, id: string): Promise<Notification> {
        this.validateUserAndStore(user);
        
        if (!id) {
            throw new AppError("Notification ID is required", 400);
        }

        const notification = await notificationRepository.markAsRead(id, user.id, user.store_id!);
        if (!notification) {
            throw new AppError("Notification not found", 404);
        }

        return notification;
    }

    async markAllNotificationsAsRead(user: User): Promise<number> {
        this.validateUserAndStore(user);
        return await notificationRepository.markAllAsRead(user.id, user.store_id!);
    }
}

export default new NotificationService();
