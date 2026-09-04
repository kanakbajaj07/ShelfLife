import express from 'express';
import asyncHandler from '../utils/asyncHandler';
import { authenticate } from '../middlewares/auth.middleware';
import pushSubscriptionRepository from '../repositories/pushSubscription.repository';
import AppError from '../utils/AppError';
import { User } from '../models/user.model';
import pushNotificationService from '../services/pushNotification.service';

const router = express.Router();

router.use(authenticate);

router.get('/vapid-public-key', asyncHandler(async (req, res) => {
    const publicKey = process.env.VAPID_PUBLIC_KEY;
    if (!publicKey) {
        throw new AppError("VAPID Configuration missing on server", 500);
    }
    res.json({ publicKey });
}));

router.post('/subscribe', asyncHandler(async (req, res) => {
    const user = (req as any).user as User;
    if (!user || !user.id || !user.store_id) {
        throw new AppError("Unauthorized or store missing", 401);
    }

    const { subscription } = req.body;
    if (!subscription || !subscription.endpoint || !subscription.keys) {
        throw new AppError("Invalid subscription payload", 400);
    }

    await pushSubscriptionRepository.saveSubscription({
        user_id: user.id,
        store_id: user.store_id,
        endpoint: subscription.endpoint,
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth
    });

    res.status(201).json({ message: "Subscription saved successfully" });
}));

router.post('/unsubscribe', asyncHandler(async (req, res) => {
    const user = (req as any).user as User;
    if (!user || !user.id) {
        throw new AppError("Unauthorized", 401);
    }

    const { endpoint } = req.body;
    if (!endpoint) {
        throw new AppError("Endpoint is required", 400);
    }

    await pushSubscriptionRepository.deleteByUserAndEndpoint(user.id, endpoint);
    res.json({ message: "Unsubscribed successfully" });
}));

router.post('/test-push', asyncHandler(async (req, res) => {
    const user = (req as any).user as User;
    if (!user || !user.id || !user.store_id) {
        throw new AppError("Unauthorized or store missing", 401);
    }

    await pushNotificationService.sendPushToUser(
        user.id, 
        user.store_id, 
        "🔔 ShelfLife Test", 
        "Web Push notifications are working successfully."
    );

    res.json({ message: "Test push initiated" });
}));

export default router;
