"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
class SaleRepository {
    async create(data, client) {
        const query = `
            INSERT INTO sales (
                store_id,
                sale_number,
                sale_date,
                subtotal,
                discount_amount,
                tax_amount,
                total_amount,
                payment_method,
                notes
            )
            VALUES (
                $1,$2,$3,$4,$5,$6,$7,$8,$9
            )
            RETURNING *;
        `;
        const values = [
            data.store_id,
            data.sale_number,
            data.sale_date ?? new Date(),
            data.subtotal,
            data.discount_amount ?? 0,
            data.tax_amount ?? 0,
            data.total_amount,
            data.payment_method,
            data.notes ?? null,
        ];
        const executor = client ?? db_1.default;
        const result = await executor.query(query, values);
        return result.rows[0];
    }
    async findAll(store_id) {
        const query = `
            SELECT *
            FROM sales
            WHERE store_id = $1
            ORDER BY sale_date DESC;
        `;
        const result = await db_1.default.query(query, [store_id]);
        return result.rows;
    }
    async findById(id, store_id) {
        const query = `
            SELECT *
            FROM sales
            WHERE id = $1
              AND store_id = $2;
        `;
        const result = await db_1.default.query(query, [id, store_id]);
        return result.rows[0] || null;
    }
    async update(id, data, store_id, client) {
        const query = `
            UPDATE sales
            SET
                subtotal = COALESCE($1, subtotal),
                discount_amount = COALESCE($2, discount_amount),
                tax_amount = COALESCE($3, tax_amount),
                total_amount = COALESCE($4, total_amount),
                payment_method = COALESCE($5, payment_method),
                notes = COALESCE($6, notes),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $7
              AND store_id = $8
            RETURNING *;
        `;
        const values = [
            data.subtotal ?? null,
            data.discount_amount ?? null,
            data.tax_amount ?? null,
            data.total_amount ?? null,
            data.payment_method ?? null,
            data.notes ?? null,
            id,
            store_id
        ];
        const executor = client ?? db_1.default;
        const result = await executor.query(query, values);
        return result.rows[0] || null;
    }
    async delete(id, store_id) {
        const query = `
            DELETE FROM sales
            WHERE id = $1
              AND store_id = $2;
        `;
        const result = await db_1.default.query(query, [id, store_id]);
        return (result.rowCount ?? 0) > 0;
    }
    async existsBySaleNumber(sale_number, store_id) {
        const query = `
            SELECT 1
            FROM sales
            WHERE sale_number = $1
              AND store_id = $2;
        `;
        const result = await db_1.default.query(query, [sale_number, store_id]);
        return (result.rowCount ?? 0) > 0;
    }
}
exports.default = new SaleRepository();
