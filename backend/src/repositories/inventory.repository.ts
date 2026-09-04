import pool from "../config/db";
import { PoolClient } from "pg";
import {
    InventoryBatch,
    CreateInventoryBatchData,
    UpdateInventoryBatchData,
} from "../models/inventory.model";

class InventoryRepository {

    async create(
        data: CreateInventoryBatchData,
        client?: PoolClient
    ): Promise<InventoryBatch> {

        const query = `
        INSERT INTO inventory_batches (
            store_id,
            product_id,
            batch_number,
            manufacturing_date,
            purchase_date,
            expiry_date,
            initial_quantity,
            remaining_quantity,
            reserved_quantity,
            buying_price,
            selling_price,
            status
        )
        VALUES (
            $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12
        )
        RETURNING *;
    `;

        const values = [
            data.store_id,
            data.product_id,
            data.batch_number,
            data.manufacturing_date ?? null,
            data.purchase_date,
            data.expiry_date,
            data.initial_quantity,
            data.remaining_quantity,
            data.reserved_quantity ?? 0,
            data.buying_price ?? null,
            data.selling_price ?? null,
            data.status ?? "IN_STOCK",
        ];

        const result = client
            ? await client.query(query, values)
            : await pool.query(query, values);

        return result.rows[0];
    }

    async findAll(store_id: string): Promise<InventoryBatch[]> {

        const query = `
        SELECT ib.*, p.name as product_name
        FROM inventory_batches ib
        LEFT JOIN products p ON ib.product_id = p.id
        WHERE ib.store_id = $1
        ORDER BY ib.expiry_date ASC;
    `;

        const result = await pool.query(query, [store_id]);

        return result.rows;
    }

    async findById(id: string, store_id: string): Promise<InventoryBatch | null> {

        const query = `
        SELECT ib.*, p.name AS product_name, p.sku
        FROM inventory_batches ib
        LEFT JOIN products p ON ib.product_id = p.id
        WHERE ib.id = $1
          AND ib.store_id = $2;
    `;

        const result = await pool.query(query, [id, store_id]);

        return result.rows[0] || null;
    }

    async update(
        id: string,
        data: UpdateInventoryBatchData,
        store_id: string
    ): Promise<InventoryBatch | null> {

        const query = `
        UPDATE inventory_batches
        SET
            batch_number = COALESCE($1, batch_number),
            manufacturing_date = COALESCE($2, manufacturing_date),
            purchase_date = COALESCE($3, purchase_date),
            expiry_date = COALESCE($4, expiry_date),
            initial_quantity = COALESCE($5, initial_quantity),
            remaining_quantity = COALESCE($6, remaining_quantity),
            reserved_quantity = COALESCE($7, reserved_quantity),
            buying_price = COALESCE($8, buying_price),
            selling_price = COALESCE($9, selling_price),
            status = COALESCE($10, status),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $11
          AND store_id = $12
        RETURNING *;
    `;

        const values = [
            data.batch_number ?? null,
            data.manufacturing_date ?? null,
            data.purchase_date ?? null,
            data.expiry_date ?? null,
            data.initial_quantity ?? null,
            data.remaining_quantity ?? null,
            data.reserved_quantity ?? null,
            data.buying_price ?? null,
            data.selling_price ?? null,
            data.status ?? null,
            id,
            store_id,
        ];

        const result = await pool.query(query, values);

        return result.rows[0] || null;
    }

    async delete(id: string, store_id: string): Promise<boolean> {

        const query = `
        DELETE FROM inventory_batches
        WHERE id = $1
          AND store_id = $2;
    `;

        const result = await pool.query(query, [id, store_id]);

        return (result.rowCount ?? 0) > 0;
    }

    async existsByBatchNumber(
        product_id: string,
        batch_number: string,
        store_id: string
    ): Promise<boolean> {

        const query = `
        SELECT 1
        FROM inventory_batches
        WHERE product_id = $1
        AND batch_number = $2
        AND store_id = $3;
    `;

        const result = await pool.query(query, [
            product_id,
            batch_number,
            store_id,
        ]);

        return (result.rowCount ?? 0) > 0;
    }

    async findAvailableBatches(
        product_id: string,
        store_id: string,
        client?: PoolClient
    ): Promise<InventoryBatch[]> {

        const query = `
        SELECT *
        FROM inventory_batches
        WHERE
            product_id = $1
            AND store_id = $2
            AND remaining_quantity > 0
            AND status = 'IN_STOCK'
        ORDER BY expiry_date ASC, id ASC
        FOR UPDATE;
    `;

        const executor = client ?? pool;
        const result = await executor.query(query, [
            product_id,
            store_id
        ]);

        return result.rows;
    }

    async updateRemainingQuantity(
    batch_id: string,
    remaining_quantity: number,
    store_id: string,
    client?: PoolClient
): Promise<InventoryBatch | null> {

    const query = `
        UPDATE inventory_batches
        SET
            remaining_quantity = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
          AND store_id = $3
        RETURNING *;
    `;

    const executor = client ?? pool;

    const result = await executor.query(query, [
        remaining_quantity,
        batch_id,
        store_id,
    ]);

    return result.rows[0] || null;
}

    async getExpiringSoon(storeId: string) {
        const query = `
            SELECT
                ib.id,
                ib.product_id,
                ib.remaining_quantity,
                ib.expiry_date,
                p.name AS product_name,
                p.sku
            FROM inventory_batches ib
            JOIN products p
                ON ib.product_id = p.id
            WHERE ib.store_id = $1
            AND ib.remaining_quantity > 0
            AND ib.expiry_date >= CURRENT_DATE
            AND ib.expiry_date <= CURRENT_DATE + INTERVAL '7 days'
            ORDER BY ib.expiry_date ASC;
        `;

        const result = await pool.query(
            query,
            [storeId]
        );

        return result.rows;
    }

}

export default new InventoryRepository();