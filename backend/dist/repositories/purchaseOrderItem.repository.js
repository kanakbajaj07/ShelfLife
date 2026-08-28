"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
class PurchaseOrderItemRepository {
    async create(data) {
        const query = `
        INSERT INTO purchase_order_items (
            purchase_order_id,
            product_id,
            quantity,
            unit_price,
            total_price
        )
        VALUES ($1,$2,$3,$4,$5)
        RETURNING *;
    `;
        const values = [
            data.purchase_order_id,
            data.product_id,
            data.quantity,
            data.unit_price ?? null,
            data.total_price ?? null,
        ];
        const result = await db_1.default.query(query, values);
        return result.rows[0];
    }
    async findAll(purchase_order_id, store_id) {
        const query = `
        SELECT poi.*
        FROM purchase_order_items poi
        JOIN purchase_orders po ON poi.purchase_order_id = po.id
        WHERE poi.purchase_order_id = $1
          AND po.store_id = $2
        ORDER BY poi.id;
    `;
        const result = await db_1.default.query(query, [purchase_order_id, store_id]);
        return result.rows;
    }
    async findById(id, store_id) {
        const query = `
        SELECT poi.*
        FROM purchase_order_items poi
        JOIN purchase_orders po ON poi.purchase_order_id = po.id
        WHERE poi.id = $1
          AND po.store_id = $2;
    `;
        const result = await db_1.default.query(query, [id, store_id]);
        return result.rows[0] || null;
    }
    async update(id, data, store_id) {
        const query = `
        UPDATE purchase_order_items poi
        SET
            quantity = COALESCE($1, poi.quantity),
            unit_price = COALESCE($2, poi.unit_price),
            total_price = COALESCE($3, poi.total_price)
        FROM purchase_orders po
        WHERE poi.id = $4
          AND poi.purchase_order_id = po.id
          AND po.store_id = $5
        RETURNING poi.*;
    `;
        const values = [
            data.quantity ?? null,
            data.unit_price ?? null,
            data.total_price ?? null,
            id,
            store_id,
        ];
        const result = await db_1.default.query(query, values);
        return result.rows[0] || null;
    }
    async delete(id, store_id) {
        const query = `
        DELETE FROM purchase_order_items poi
        USING purchase_orders po
        WHERE poi.id = $1
          AND poi.purchase_order_id = po.id
          AND po.store_id = $2;
    `;
        const result = await db_1.default.query(query, [id, store_id]);
        return (result.rowCount ?? 0) > 0;
    }
}
exports.default = new PurchaseOrderItemRepository();
