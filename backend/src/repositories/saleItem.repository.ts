import { PoolClient } from "pg";
import pool from "../config/db";
import {
    SaleItem,
    CreateSaleItemData,
    UpdateSaleItemData,
} from "../models/saleItem.model";

class SaleItemRepository {

    async create(
    data: CreateSaleItemData,
    client?: PoolClient
): Promise<SaleItem> {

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

    const executor = client ?? pool;

    const result = await executor.query(query, values);

    return result.rows[0];
}

    async findAll(
        sale_id: string,
        store_id: string
    ): Promise<SaleItem[]> {

        const query = `
            SELECT si.*
            FROM sale_items si
            JOIN sales s ON si.sale_id = s.id
            WHERE si.sale_id = $1
              AND s.store_id = $2;
        `;

        const result = await pool.query(query, [sale_id, store_id]);

        return result.rows;
    }

    async findById(
        id: string,
        store_id: string
    ): Promise<SaleItem | null> {

        const query = `
            SELECT si.*
            FROM sale_items si
            JOIN sales s ON si.sale_id = s.id
            WHERE si.id = $1
              AND s.store_id = $2;
        `;

        const result = await pool.query(query, [id, store_id]);

        return result.rows[0] || null;
    }

    async update(
    id: string,
    data: UpdateSaleItemData,
    store_id: string
): Promise<SaleItem | null> {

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

    const result = await pool.query(query, values);

    return result.rows[0] || null;
}
    async delete(
        id: string,
        store_id: string
    ): Promise<boolean> {

        const query = `
            DELETE FROM sale_items si
            USING sales s
            WHERE si.id = $1
              AND si.sale_id = s.id
              AND s.store_id = $2;
        `;

        const result = await pool.query(query, [id, store_id]);

        return (result.rowCount ?? 0) > 0;
    }

    async getProductSalesHistory(
    product_id: string,
    store_id: string
): Promise<{ sale_date: Date; quantity: number }[]> {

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

    const result = await pool.query(
        query,
        [product_id, store_id]
    );

    return result.rows;
}

    async getTopSellingProduct(
        store_id: string
    ): Promise<string | null> {
        const query = `
            SELECT si.product_id
            FROM sale_items si
            INNER JOIN sales s ON si.sale_id = s.id
            WHERE s.store_id = $1
            GROUP BY si.product_id
            ORDER BY SUM(si.quantity) DESC
            LIMIT 1;
        `;
        const result = await pool.query(query, [store_id]);
        return result.rows[0]?.product_id || null;
    }

}

export default new SaleItemRepository();