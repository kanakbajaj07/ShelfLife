import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import notificationController from "../controllers/notification.controller";

const router = Router();

// All notification routes require authentication
router.use(authenticate);

// Get unread count
router.get("/unread-count", notificationController.getUnreadCount);

// Mark all as read
router.patch("/read-all", notificationController.markAllAsRead);

// Create test notification (internal/testing endpoint)
router.post("/test", notificationController.createTestNotification);

// Get single notification
router.get("/:id", notificationController.getNotificationById);

// Mark single as read
router.patch("/:id/read", notificationController.markAsRead);

// Get all notifications (with pagination)
router.get("/", notificationController.getNotifications);

export default router;
