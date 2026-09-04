import { Response } from "express";
import asyncHandler from "../utils/asyncHandler";
import notificationService from "../services/notification.service";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import AppError from "../utils/AppError";

class NotificationController {
    
    // Get all notifications for user
    getNotifications = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;

        const notifications = await notificationService.getUserNotifications(req.user, page, limit);
        const safeNotifications = notifications || [];

        res.status(200).json({
            success: true,
            count: safeNotifications.length,
            page,
            limit,
            data: safeNotifications
        });
    });

    // Get unread notification count
    getUnreadCount = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const count = await notificationService.getUnreadCount(req.user);

        res.status(200).json({
            success: true,
            data: {
                count
            }
        });
    });

    // Get single notification
    getNotificationById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }
        
        const notification = await notificationService.getNotificationById(req.user, req.params.id as string);

        res.status(200).json({
            success: true,
            data: notification
        });
    });

    // Mark single notification as read
    markAsRead = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const notification = await notificationService.markNotificationAsRead(req.user, req.params.id as string);

        res.status(200).json({
            success: true,
            message: "Notification marked as read",
            data: notification
        });
    });

    // Mark all notifications as read
    markAllAsRead = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }

        const count = await notificationService.markAllNotificationsAsRead(req.user);

        res.status(200).json({
            success: true,
            message: `Marked ${count} notifications as read`,
            data: {
                updated_count: count
            }
        });
    });
    
    // Internal endpoint for creating a mock notification (useful for testing manually)
    // We'll expose this but since the UI won't use it right away, it's mostly for test fulfillment
    createTestNotification = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        if (!req.user) {
            throw new AppError("Unauthorized", 401);
        }
        
        const notification = await notificationService.createNotification(req.user, req.body);
        
        res.status(201).json({
            success: true,
            message: "Notification created",
            data: notification
        });
    });
}

export default new NotificationController();
