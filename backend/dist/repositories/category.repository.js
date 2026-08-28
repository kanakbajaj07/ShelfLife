"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const connection_1 = __importDefault(require("../database/connection"));
class CategoryRepository {
    async create(data) {
        const query = `
      INSERT INTO categories (
        store_id,
        parent_category_id,
        name,
        description
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
        const values = [
            data.store_id,
            data.parent_category_id ?? null,
            data.name,
            data.description ?? null,
        ];
        const result = await connection_1.default.query(query, values);
        return result.rows[0];
    }
    async findAll(store_id) {
        const query = `
    SELECT *
    FROM categories
    WHERE store_id = $1
      AND is_active = true
    ORDER BY created_at DESC;
  `;
        const result = await connection_1.default.query(query, [store_id]);
        return result.rows;
    }
    async findById(id, store_id) {
        const query = `
    SELECT *
    FROM categories
    WHERE id = $1
      AND store_id = $2
      AND is_active = true;
  `;
        const result = await connection_1.default.query(query, [id, store_id]);
        return result.rows[0];
    }
    async update(id, data, store_id) {
        const query = `
    UPDATE categories
    SET
      name = COALESCE($1, name),
      description = COALESCE($2, description),
      parent_category_id = COALESCE($3, parent_category_id)
    WHERE id = $4
      AND store_id = $5
      AND is_active = true
    RETURNING *;
  `;
        const values = [
            data.name ?? null,
            data.description ?? null,
            data.parent_category_id ?? null,
            id,
            store_id,
        ];
        const result = await connection_1.default.query(query, values);
        return result.rows[0];
    }
    async softDelete(id, store_id) {
        const query = `
    UPDATE categories
    SET is_active = false
    WHERE id = $1
      AND store_id = $2
      AND is_active = true
    RETURNING *;
  `;
        const result = await connection_1.default.query(query, [id, store_id]);
        return result.rows[0];
    }
}
exports.default = new CategoryRepository();
