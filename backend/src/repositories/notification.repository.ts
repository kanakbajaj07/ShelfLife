import pool from "../config/db";
import { Notification, CreateNotificationData } from "../models/notification.model";

class NotificationRepository {
    async create(data: CreateNotificationData): Promise<Notification> {
        const query = `
            INSERT INTO notifications (
                user_id,
                store_id,
                title,
                message,
                type,
                priority,
                reference_id,
                reference_type
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *;
        `;
        const values = [
            data.user_id,
            data.store_id,
            data.title,
            data.message,
            data.type,
            data.priority || 'NORMAL',
            data.reference_id || null,
            data.reference_type || null
        ];
        const result = await pool.query(query, values);
        return result.rows[0];
    }

    async findById(id: string, user_id: string, store_id: string): Promise<Notification | null> {
        const query = `
            SELECT * FROM notifications 
            WHERE id = $1 AND user_id = $2 AND store_id = $3
        `;
        const result = await pool.query(query, [id, user_id, store_id]);
        return result.rows[0] || null;
    }

    async findByUser(user_id: string, store_id: string, limit: number, offset: number): Promise<Notification[]> {
        const query = `
            SELECT * FROM notifications 
            WHERE user_id = $1 AND store_id = $2
            ORDER BY created_at DESC
            LIMIT $3 OFFSET $4
        `;
        const result = await pool.query(query, [user_id, store_id, limit, offset]);
        return result.rows || [];
    }

    async countUnread(user_id: string, store_id: string): Promise<number> {
        const query = `
            SELECT COUNT(*) FROM notifications 
            WHERE user_id = $1 AND store_id = $2 AND is_read = false
        `;
        const result = await pool.query(query, [user_id, store_id]);
        return parseInt(result.rows[0].count, 10);
    }

    async markAsRead(id: string, user_id: string, store_id: string): Promise<Notification | null> {
        const query = `
            UPDATE notifications 
            SET is_read = true, updated_at = CURRENT_TIMESTAMP
            WHERE id = $1 AND user_id = $2 AND store_id = $3
            RETURNING *;
        `;
        const result = await pool.query(query, [id, user_id, store_id]);
        return result.rows[0] || null;
    }

    async markAllAsRead(user_id: string, store_id: string): Promise<number> {
        const query = `
            UPDATE notifications 
            SET is_read = true, updated_at = CURRENT_TIMESTAMP
            WHERE user_id = $1 AND store_id = $2 AND is_read = false
        `;
        const result = await pool.query(query, [user_id, store_id]);
        return result.rowCount || 0;
    }
    async lockAndSendSms(id: string, sendCallback: () => Promise<boolean>): Promise<boolean> {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const lockQuery = `SELECT id, sms_sent FROM notifications WHERE id = $1 FOR UPDATE NOWAIT`;
            const lockResult = await client.query(lockQuery, [id]);
            
            if (lockResult.rows.length === 0 || lockResult.rows[0].sms_sent) {
                await client.query('ROLLBACK');
                return false; 
            }

            const success = await sendCallback();
            
            if (success) {
                await client.query(`UPDATE notifications SET sms_sent = true, sms_sent_at = CURRENT_TIMESTAMP WHERE id = $1`, [id]);
                await client.query('COMMIT');
                return true;
            } else {
                await client.query('ROLLBACK');
                return false;
            }
        } catch (e: any) {
            await client.query('ROLLBACK');
            if (e.code === '55P03') { // lock_not_available
                console.log(`[NotificationRepository] Notification ${id} is currently locked by another process. Skipping SMS.`);
            } else {
                console.error("[NotificationRepository] Error during SMS transaction:", e);
            }
            return false;
        } finally {
            client.release();
        }
    }


}

export default new NotificationRepository();
