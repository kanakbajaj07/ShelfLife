import pool from "../config/db";
import { CreateWasteRecordData, UpdateWasteRecordData, WasteRecord } from "../models/waste.model";
import { PoolClient } from "pg";

class WasteRepository {

    async create(data: CreateWasteRecordData, client?: PoolClient): Promise<WasteRecord> {
        const query = `
            INSERT INTO waste_records (
                store_id,
                batch_id,
                quantity,
                reason,
                cost_loss,
                notes,
                disposed_at
            )
            VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, CURRENT_TIMESTAMP))
            RETURNING *;
        `;

        const values = [
            data.store_id,
            data.batch_id,
            data.quantity,
            data.reason,
            data.cost_loss || null,
            data.notes || null,
            data.disposed_at || null
        ];

        const executor = client || pool;
        const result = await executor.query(query, values);

        return result.rows[0];
    }

    async findAll(store_id: string): Promise<WasteRecord[]> {
        const query = `
            SELECT * FROM waste_records 
            WHERE store_id = $1
            ORDER BY created_at DESC;
        `;
        const result = await pool.query(query, [store_id]);
        return result.rows;
    }

    async findById(id: string, store_id: string): Promise<WasteRecord | null> {
        const query = `
            SELECT * FROM waste_records 
            WHERE id = $1 AND store_id = $2;
        `;
        const result = await pool.query(query, [id, store_id]);
        return result.rows[0] || null;
    }

    async update(id: string, data: UpdateWasteRecordData, store_id: string): Promise<WasteRecord | null> {
        const fields: string[] = [];
        const values: any[] = [];
        let index = 1;

        if (data.quantity !== undefined) {
            fields.push(`quantity = $${index++}`);
            values.push(data.quantity);
        }
        if (data.reason !== undefined) {
            fields.push(`reason = $${index++}`);
            values.push(data.reason);
        }
        if (data.cost_loss !== undefined) {
            fields.push(`cost_loss = $${index++}`);
            values.push(data.cost_loss);
        }
        if (data.notes !== undefined) {
            fields.push(`notes = $${index++}`);
            values.push(data.notes);
        }
        if (data.disposed_at !== undefined) {
            fields.push(`disposed_at = $${index++}`);
            values.push(data.disposed_at);
        }

        if (fields.length === 0) {
            return this.findById(id, store_id);
        }

        values.push(id);
        const idIndex = index++;
        values.push(store_id);
        const storeIdIndex = index;

        const query = `
            UPDATE waste_records
            SET ${fields.join(', ')}
            WHERE id = $${idIndex} AND store_id = $${storeIdIndex}
            RETURNING *;
        `;

        const result = await pool.query(query, values);
        return result.rows[0] || null;
    }

    async delete(id: string, store_id: string): Promise<boolean> {
        const query = `
            DELETE FROM waste_records
            WHERE id = $1 AND store_id = $2
            RETURNING id;
        `;
        const result = await pool.query(query, [id, store_id]);
        return (result.rowCount || 0) > 0;
    }

}

export default new WasteRepository();