"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
class SaleItemRepository {
    async create(data, client) {
        const query = `
        INSERT INTO sale_items (
            sale_id,
            product_id,
            inventory_batch_id,
            quantity,
            unit_price,
            discount_percent,
            total_price
        )
        VALUES (
            $1,$2,$3,$4,$5,$6,$7
        )
        RETURNING *;
    `;
        const values = [
            data.sale_id,
            data.product_id,
            data.inventory_batch_id ?? null,
            data.quantity,
            data.unit_price,
            data.discount_percent ?? 0,
            data.total_price,
        ];
        const executor = client ?? db_1.default;
        const result = await executor.query(query, values);
        return result.rows[0];
    }
    async findAll(sale_id, store_id) {
        const query = `
            SELECT si.*
            FROM sale_items si
            JOIN sales s ON si.sale_id = s.id
            WHERE si.sale_id = $1
              AND s.store_id = $2;
        `;
        const result = await db_1.default.query(query, [sale_id, store_id]);
        return result.rows;
    }
    async findById(id, store_id) {
        const query = `
            SELECT si.*
            FROM sale_items si
            JOIN sales s ON si.sale_id = s.id
            WHERE si.id = $1
              AND s.store_id = $2;
        `;
        const result = await db_1.default.query(query, [id, store_id]);
        return result.rows[0] || null;
    }
    async update(id, data, store_id) {
        const query = `
        UPDATE sale_items si
        SET
            quantity = COALESCE($1, si.quantity),
            unit_price = COALESCE($2, si.unit_price),
            discount_percent = COALESCE($3, si.discount_percent),
            total_price = COALESCE($4, si.total_price)
        FROM sales s
        WHERE si.id = $5
          AND si.sale_id = s.id
          AND s.store_id = $6
        RETURNING si.*;
    `;
        const values = [
            data.quantity ?? null,
            data.unit_price ?? null,
            data.discount_percent ?? null,
            data.total_price ?? null,
            id,
            store_id
        ];
        const result = await db_1.default.query(query, values);
        return result.rows[0] || null;
    }
    async delete(id, store_id) {
        const query = `
            DELETE FROM sale_items si
            USING sales s
            WHERE si.id = $1
              AND si.sale_id = s.id
              AND s.store_id = $2;
        `;
        const result = await db_1.default.query(query, [id, store_id]);
        return (result.rowCount ?? 0) > 0;
    }
    async getProductSalesHistory(product_id, store_id) {
        const query = `
        SELECT
            s.sale_date,
            si.quantity
        FROM sale_items si
        INNER JOIN sales s
            ON si.sale_id = s.id
        WHERE
            si.product_id = $1
            AND s.store_id = $2
        ORDER BY s.sale_date ASC;
    `;
        const result = await db_1.default.query(query, [product_id, store_id]);
        return result.rows;
    }
}
exports.default = new SaleItemRepository();
