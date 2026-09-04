import webPush from 'web-push';
import pushSubscriptionRepository from '../repositories/pushSubscription.repository';

// Initialize web-push with VAPID keys
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    webPush.setVapidDetails(
        process.env.VAPID_SUBJECT || 'mailto:admin@shelflife.app',
        process.env.VAPID_PUBLIC_KEY,
        process.env.VAPID_PRIVATE_KEY
    );
} else {
    console.warn('[PushService] VAPID keys are missing from environment variables. Web push will fail.');
}

class PushNotificationService {
    async sendPushToUser(user_id: string, store_id: string, title: string, body: string, url: string = '/dashboard/notifications'): Promise<void> {
        try {
            const subscriptions = await pushSubscriptionRepository.findByUserAndStore(user_id, store_id);
            
            if (subscriptions.length === 0) {
                return;
            }

            const payload = JSON.stringify({
                title,
                body,
                url,
                icon: '/icon-192x192.png' // Default icon if placed in public dir
            });

            const sendPromises = subscriptions.map(async (sub) => {
                const pushSubscription = {
                    endpoint: sub.endpoint,
                    keys: {
                        p256dh: sub.p256dh,
                        auth: sub.auth
                    }
                };

                try {
                    await webPush.sendNotification(pushSubscription, payload);
                    console.log(`[PushService] Push sent successfully to endpoint: ${sub.endpoint.substring(0, 30)}...`);
                } catch (error: any) {
                    if (error.statusCode === 404 || error.statusCode === 410) {
                        console.log(`[PushService] Subscription expired for user ${user_id}. Removing endpoint.`);
                        await pushSubscriptionRepository.deleteByEndpoint(sub.endpoint);
                    } else {
                        console.error(`[PushService] Failed to send push to user ${user_id}:`, error.message);
                    }
                }
            });

            await Promise.allSettled(sendPromises);
        } catch (error) {
            console.error('[PushService] Error in sendPushToUser:', error);
        }
    }
}

export default new PushNotificationService();
