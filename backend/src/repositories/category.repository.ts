import pool from "../database/connection";
import {
  Category,
  CreateCategoryData,
  UpdateCategoryData,
} from "../models/category.model";

class CategoryRepository {
    async create(data: CreateCategoryData): Promise<Category> {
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

        const result = await pool.query(query, values);

        return result.rows[0];
    }

    async findAll(store_id: string) {
        const query = `
    SELECT *
    FROM categories
    WHERE store_id = $1
      AND is_active = true
    ORDER BY created_at DESC;
  `;

        const result = await pool.query(query, [store_id]);

        return result.rows;
    }

    async findById(id: string, store_id: string) {
        const query = `
    SELECT *
    FROM categories
    WHERE id = $1
      AND store_id = $2
      AND is_active = true;
  `;

        const result = await pool.query(query, [id, store_id]);

        return result.rows[0];
    }

    async update(id: string, data: UpdateCategoryData, store_id: string) {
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

        const result = await pool.query(query, values);

        return result.rows[0];
    }

    async softDelete(id: string, store_id: string) {
        const query = `
    UPDATE categories
    SET is_active = false
    WHERE id = $1
      AND store_id = $2
      AND is_active = true
    RETURNING *;
  `;

        const result = await pool.query(query, [id, store_id]);

        return result.rows[0];
    }
}

export default new CategoryRepository();