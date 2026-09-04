import pool from "../database/connection";
import { NotificationPreference, UpdatePreferenceDTO } from "../models/notificationPreference.model";

class NotificationPreferenceRepository {
    async getPreferences(user_id: string, store_id: string): Promise<NotificationPreference | null> {
        const query = `
            SELECT * FROM notification_preferences
            WHERE user_id = $1 AND store_id = $2
        `;
        const result = await pool.query(query, [user_id, store_id]);
        return result.rows[0] || null;
    }

    async upsertPreferences(
        user_id: string,
        store_id: string,
        data: UpdatePreferenceDTO
    ): Promise<NotificationPreference> {
        // We use INSERT ... ON CONFLICT (user_id, store_id) DO UPDATE
        // This requires the constraint user_store_notif_pref_unique to exist.
        
        const query = `
            INSERT INTO notification_preferences (
                user_id, 
                store_id, 
                push_enabled,
                low_stock_alerts, 
                out_of_stock_alerts, 
                expiry_alerts, 
                reorder_alerts
            ) VALUES ($1, $2, $3, $4, $5, $6, $7)
            ON CONFLICT (user_id, store_id) DO UPDATE SET
                push_enabled = EXCLUDED.push_enabled,
                low_stock_alerts = EXCLUDED.low_stock_alerts,
                out_of_stock_alerts = EXCLUDED.out_of_stock_alerts,
                expiry_alerts = EXCLUDED.expiry_alerts,
                reorder_alerts = EXCLUDED.reorder_alerts,
                updated_at = CURRENT_TIMESTAMP
            RETURNING *;
        `;

        // Coalesce undefined to true/false defaults just in case, though the service will validate.
        const values = [
            user_id,
            store_id,
            data.push_enabled ?? true,
            data.low_stock_alerts ?? true,
            data.out_of_stock_alerts ?? true,
            data.expiry_alerts ?? true,
            data.reorder_alerts ?? false
        ];

        const result = await pool.query(query, values);
        return result.rows[0];
    }
}

export default new NotificationPreferenceRepository();
