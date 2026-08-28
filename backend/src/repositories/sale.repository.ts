import { PoolClient } from "pg";
import pool from "../config/db";
import {
    Sale,
    CreateSaleData,
    UpdateSaleData,
} from "../models/sale.model";

class SaleRepository {

    async create(
        data: CreateSaleData,
        client?: PoolClient
    ): Promise<Sale> {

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

        const executor = client ?? pool;

        const result = await executor.query(query, values);

        return result.rows[0];
    }

    async findAll(store_id: string): Promise<Sale[]> {

        const query = `
            SELECT *
            FROM sales
            WHERE store_id = $1
            ORDER BY sale_date DESC;
        `;

        const result = await pool.query(query, [store_id]);

        return result.rows;
    }

    async findById(id: string, store_id: string): Promise<Sale | null> {

        const query = `
            SELECT *
            FROM sales
            WHERE id = $1
              AND store_id = $2;
        `;

        const result = await pool.query(query, [id, store_id]);

        return result.rows[0] || null;
    }

    async update(
        id: string,
        data: UpdateSaleData,
        store_id: string,
        client?: PoolClient
    ): Promise<Sale | null> {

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

        const executor = client ?? pool;
        const result = await executor.query(query, values);

        return result.rows[0] || null;
    }



    async delete(id: string, store_id: string): Promise<boolean> {

        const query = `
            DELETE FROM sales
            WHERE id = $1
              AND store_id = $2;
        `;

        const result = await pool.query(query, [id, store_id]);

        return (result.rowCount ?? 0) > 0;
    }

    async existsBySaleNumber(
        sale_number: string,
        store_id: string
    ): Promise<boolean> {

        const query = `
            SELECT 1
            FROM sales
            WHERE sale_number = $1
              AND store_id = $2;
        `;

        const result = await pool.query(query, [sale_number, store_id]);

        return (result.rowCount ?? 0) > 0;
    }

}

export default new SaleRepository();