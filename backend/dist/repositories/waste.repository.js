"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
class WasteRepository {
    async create(data, client) {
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
        const executor = client || db_1.default;
        const result = await executor.query(query, values);
        return result.rows[0];
    }
    async findAll(store_id) {
        const query = `
            SELECT * FROM waste_records 
            WHERE store_id = $1
            ORDER BY created_at DESC;
        `;
        const result = await db_1.default.query(query, [store_id]);
        return result.rows;
    }
    async findById(id, store_id) {
        const query = `
            SELECT * FROM waste_records 
            WHERE id = $1 AND store_id = $2;
        `;
        const result = await db_1.default.query(query, [id, store_id]);
        return result.rows[0] || null;
    }
    async update(id, data, store_id) {
        const fields = [];
        const values = [];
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
        const result = await db_1.default.query(query, values);
        return result.rows[0] || null;
    }
    async delete(id, store_id) {
        const query = `
            DELETE FROM waste_records
            WHERE id = $1 AND store_id = $2
            RETURNING id;
        `;
        const result = await db_1.default.query(query, [id, store_id]);
        return (result.rowCount || 0) > 0;
    }
}
exports.default = new WasteRepository();
