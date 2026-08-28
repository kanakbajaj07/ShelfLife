"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
class SupplierRepository {
    async create(data) {
        const query = `
        INSERT INTO suppliers
        (
            store_id,
            name,
            contact_name,
            email,
            phone,
            address,
            lead_time_days
        )
        VALUES
        ($1,$2,$3,$4,$5,$6,$7)
        RETURNING *;
    `;
        const values = [
            data.store_id,
            data.name,
            data.contact_name ?? null,
            data.email ?? null,
            data.phone ?? null,
            data.address ?? null,
            data.lead_time_days ?? 0,
        ];
        const result = await db_1.default.query(query, values);
        return result.rows[0];
    }
    async findAll(store_id) {
        const query = `
        SELECT *
        FROM suppliers
        WHERE store_id = $1
         AND is_active = true
        ORDER BY name ASC;
    `;
        const result = await db_1.default.query(query, [store_id]);
        return result.rows;
    }
    async findById(id, store_id) {
        const query = `
        SELECT *
        FROM suppliers
        WHERE id = $1
         AND store_id = $2
         AND is_active = true;
    `;
        const result = await db_1.default.query(query, [id, store_id]);
        return result.rows[0] || null;
    }
    async update(id, data, store_id) {
        const query = `
        UPDATE suppliers
        SET
            name = COALESCE($1, name),
            contact_name = COALESCE($2, contact_name),
            email = COALESCE($3, email),
            phone = COALESCE($4, phone),
            address = COALESCE($5, address),
            lead_time_days = COALESCE($6, lead_time_days),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $7
         AND store_id = $8
         AND is_active = true
        RETURNING *;
    `;
        const values = [
            data.name ?? null,
            data.contact_name ?? null,
            data.email ?? null,
            data.phone ?? null,
            data.address ?? null,
            data.lead_time_days ?? null,
            id,
            store_id,
        ];
        const result = await db_1.default.query(query, values);
        return result.rows[0] || null;
    }
    async softDelete(id, store_id) {
        const query = `
        UPDATE suppliers
        SET
            is_active = false,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
          AND store_id = $2
          AND is_active = true
        RETURNING *;
    `;
        const result = await db_1.default.query(query, [id, store_id]);
        return result.rows[0] || null;
    }
    async existsByName(store_id, name) {
        const query = `
        SELECT 1
        FROM suppliers
        WHERE store_id = $1
           AND LOWER(name) = LOWER($2)
           AND is_active = true;
    `;
        const result = await db_1.default.query(query, [store_id, name]);
        return (result.rowCount ?? 0) > 0;
    }
}
exports.default = new SupplierRepository();
