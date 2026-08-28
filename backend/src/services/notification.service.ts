import notificationRepository from "../repositories/notification.repository";
import userRepository from "../repositories/user.repository";
import AppError from "../utils/AppError";
import { CreateNotificationData, Notification } from "../models/notification.model";
import { User } from "../models/user.model";
import smsService from "./sms.service";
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

        // Asynchronously process SMS so we don't block the critical path
        void this.processNotificationForSms(notification, user.store_id!);

        return notification;
    }

    private async processNotificationForSms(notification: Notification, store_id: string) {
        try {
            // 1. Check SMS eligibility
            const eligibleTypes = ['OUT_OF_STOCK', 'LOW_STOCK', 'EXPIRING_SOON', 'REORDER_REQUIRED'];
            if (!eligibleTypes.includes(notification.type)) {
                return; // Not eligible
            }

            // 2. Prevent duplicates (just in case this is ever called manually again)
            if (notification.sms_sent) {
                return;
            }

            // 3. Identify Owners for this store
            const owners = await userRepository.findOwnersByStoreId(store_id);
            if (!owners || owners.length === 0) {
                return;
            }

            // 4. For each Owner, check preferences and send SMS
            for (const owner of owners) {
                if (!owner.phone) {
                    console.log(`[NotificationService] Owner ${owner.id} has no phone number. Skipping SMS.`);
                    continue;
                }

                // Get preference for this specific owner and store
                let prefsRecord = await notificationPreferenceRepository.getPreferences(owner.id, store_id);
                let prefs = prefsRecord || {
                    low_stock_alerts: true,
                    out_of_stock_alerts: true,
                    expiry_alerts: true,
                    reorder_alerts: false
                };

                // Check preference map
                let isEnabled = false;
                if (notification.type === 'LOW_STOCK') isEnabled = prefs.low_stock_alerts;
                else if (notification.type === 'OUT_OF_STOCK') isEnabled = prefs.out_of_stock_alerts;
                else if (notification.type === 'EXPIRING_SOON') isEnabled = prefs.expiry_alerts;
                else if (notification.type === 'REORDER_REQUIRED') isEnabled = prefs.reorder_alerts;

                if (!isEnabled) {
                    console.log(`[NotificationService] Owner ${owner.id} has SMS disabled for ${notification.type}. Skipping.`);
                    continue;
                }

                // Format SMS message
                let message = "";
                if (notification.type === 'LOW_STOCK') {
                    message = `ShelfLife Alert: ${notification.title}. ${notification.message}`;
                } else if (notification.type === 'OUT_OF_STOCK') {
                    message = `ShelfLife Alert: ${notification.title}. ${notification.message}`;
                } else if (notification.type === 'EXPIRING_SOON') {
                    message = `ShelfLife Alert: ${notification.title}. ${notification.message}`;
                } else if (notification.type === 'REORDER_REQUIRED') {
                    message = `ShelfLife Alert: ${notification.title}. ${notification.message}`;
                } else {
                    message = `ShelfLife Alert: ${notification.message}`;
                }

                // Send SMS
                const success = await smsService.sendSms(owner.phone, message);
                
                if (success) {
                    await notificationRepository.updateSmsStatus(notification.id);
                }
            }

        } catch (error) {
            console.error("[NotificationService] Error processing SMS notification:", error);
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
