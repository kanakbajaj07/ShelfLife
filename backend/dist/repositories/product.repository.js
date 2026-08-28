"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
class ProductRepository {
    async create(data) {
        const query = `
        INSERT INTO products (
            store_id,
            supplier_id,
            category_id,
            sku,
            barcode,
            name,
            description,
            unit,
            reorder_point,
            reorder_quantity,
            shelf_life_days,
            is_perishable
        )
        VALUES (
            $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12
        )
        RETURNING *;
    `;
        const values = [
            data.store_id,
            data.supplier_id ?? null,
            data.category_id ?? null,
            data.sku,
            data.barcode ?? null,
            data.name,
            data.description ?? null,
            data.unit,
            data.reorder_point ?? 10,
            data.reorder_quantity ?? 20,
            data.shelf_life_days,
            data.is_perishable ?? true,
        ];
        const result = await db_1.default.query(query, values);
        return result.rows[0];
    }
    async findAll(store_id) {
        const query = `
        SELECT *
        FROM products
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
        FROM products
        WHERE id = $1
          AND store_id = $2
          AND is_active = true;
    `;
        const result = await db_1.default.query(query, [id, store_id]);
        return result.rows[0] || null;
    }
    async update(id, data, store_id) {
        const query = `
        UPDATE products
        SET
            supplier_id = COALESCE($1, supplier_id),
            category_id = COALESCE($2, category_id),
            sku = COALESCE($3, sku),
            barcode = COALESCE($4, barcode),
            name = COALESCE($5, name),
            description = COALESCE($6, description),
            unit = COALESCE($7, unit),
            reorder_point = COALESCE($8, reorder_point),
            reorder_quantity = COALESCE($9, reorder_quantity),
            shelf_life_days = COALESCE($10, shelf_life_days),
            is_perishable = COALESCE($11, is_perishable),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $12
          AND store_id = $13
          AND is_active = true
        RETURNING *;
    `;
        const values = [
            data.supplier_id ?? null,
            data.category_id ?? null,
            data.sku ?? null,
            data.barcode ?? null,
            data.name ?? null,
            data.description ?? null,
            data.unit ?? null,
            data.reorder_point ?? null,
            data.reorder_quantity ?? null,
            data.shelf_life_days ?? null,
            data.is_perishable ?? null,
            id,
            store_id,
        ];
        const result = await db_1.default.query(query, values);
        return result.rows[0] || null;
    }
    async softDelete(id, store_id) {
        const query = `
        UPDATE products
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
    async existsBySku(sku, store_id) {
        const query = `
        SELECT 1
        FROM products
        WHERE LOWER(sku) = LOWER($1)
          AND store_id = $2
          AND is_active = true;
    `;
        const result = await db_1.default.query(query, [sku, store_id]);
        return (result.rowCount ?? 0) > 0;
    }
    async existsByBarcode(barcode, store_id) {
        const query = `
        SELECT 1
        FROM products
        WHERE barcode = $1
          AND store_id = $2
          AND is_active = true;
    `;
        const result = await db_1.default.query(query, [barcode, store_id]);
        return (result.rowCount ?? 0) > 0;
    }
}
exports.default = new ProductRepository();
