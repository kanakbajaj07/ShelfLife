"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
class StoreRepository {
    async create(name) {
        const query = `
            INSERT INTO stores (
                name
            )
            VALUES ($1)
            RETURNING *;
        `;
        const result = await db_1.default.query(query, [name]);
        return result.rows[0];
    }
    async findAll() {
        const query = `
        SELECT *
        FROM stores
        WHERE is_active = TRUE
        ORDER BY created_at DESC;
    `;
        const result = await db_1.default.query(query);
        return result.rows;
    }
    async findById(id) {
        const query = `
        SELECT *
        FROM stores
        WHERE id = $1
        AND is_active = TRUE;
    `;
        const result = await db_1.default.query(query, [id]);
        return result.rows[0] || null;
    }
    async update(id, store) {
        const query = `
        UPDATE stores
        SET
            name = $1,
            store_type = $2,
            address = $3,
            city = $4,
            country = $5,
            timezone = $6,
            currency = $7,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $8
        AND is_active = TRUE
        RETURNING *;
    `;
        const values = [
            store.name,
            store.store_type,
            store.address,
            store.city,
            store.country,
            store.timezone,
            store.currency,
            id
        ];
        const result = await db_1.default.query(query, values);
        return result.rows[0] || null;
    }
    async delete(id) {
        const query = `
        UPDATE stores
        SET
            is_active = FALSE,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        AND is_active = TRUE
        RETURNING *;
    `;
        const result = await db_1.default.query(query, [id]);
        return result.rows[0] || null;
    }
}
exports.default = new StoreRepository();
