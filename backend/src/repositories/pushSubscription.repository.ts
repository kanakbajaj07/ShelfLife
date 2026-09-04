import pool from '../config/db';
import { CreatePushSubscriptionDTO, PushSubscriptionModel } from '../models/pushSubscription.model';

class PushSubscriptionRepository {
    async saveSubscription(data: CreatePushSubscriptionDTO): Promise<PushSubscriptionModel> {
        const query = `
            INSERT INTO push_subscriptions (user_id, store_id, endpoint, p256dh, auth)
            VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (user_id, endpoint) 
            DO UPDATE SET 
                store_id = EXCLUDED.store_id,
                p256dh = EXCLUDED.p256dh, 
                auth = EXCLUDED.auth,
                updated_at = CURRENT_TIMESTAMP
            RETURNING *;
        `;
        const values = [data.user_id, data.store_id, data.endpoint, data.p256dh, data.auth];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    async findByUserAndStore(user_id: string, store_id: string): Promise<PushSubscriptionModel[]> {
        const query = `SELECT * FROM push_subscriptions WHERE user_id = $1 AND store_id = $2;`;
        const result = await pool.query(query, [user_id, store_id]);
        return result.rows;
    }

    async deleteByEndpoint(endpoint: string): Promise<void> {
        const query = `DELETE FROM push_subscriptions WHERE endpoint = $1;`;
        await pool.query(query, [endpoint]);
    }
    
    async deleteByUserAndEndpoint(user_id: string, endpoint: string): Promise<void> {
        const query = `DELETE FROM push_subscriptions WHERE user_id = $1 AND endpoint = $2;`;
        await pool.query(query, [user_id, endpoint]);
    }
}

export default new PushSubscriptionRepository();
