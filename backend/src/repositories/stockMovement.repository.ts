import pool from "../config/db";
import { PoolClient } from "pg";
import {
    StockMovement,
    CreateStockMovementData,
    UpdateStockMovementData,
} from "../models/stockMovement.model";

class StockMovementRepository {

    async create(
        data: CreateStockMovementData,
        client?: PoolClient
    ): Promise<StockMovement> {

        const query = `
        INSERT INTO stock_movements (
            batch_id,
            movement_type,
            quantity,
            reason
        )
        VALUES ($1, $2, $3, $4)
        RETURNING *;
    `;

        const values = [
            data.batch_id,
            data.movement_type,
            data.quantity,
            data.reason ?? null,
        ];

        const result = client
            ? await client.query(query, values)
            : await pool.query(query, values);

        return result.rows[0];
    }

    async findAll(batch_id: string, store_id: string): Promise<StockMovement[]> {

        const query = `
        SELECT sm.*
        FROM stock_movements sm
        JOIN inventory_batches ib ON sm.batch_id = ib.id
        WHERE sm.batch_id = $1
          AND ib.store_id = $2
        ORDER BY sm.created_at DESC;
    `;

        const result = await pool.query(query, [batch_id, store_id]);

        return result.rows;
    }

    async findById(
        id: string,
        store_id: string
    ): Promise<StockMovement | null> {

        const query = `
        SELECT sm.*
        FROM stock_movements sm
        JOIN inventory_batches ib ON sm.batch_id = ib.id
        WHERE sm.id = $1
          AND ib.store_id = $2;
    `;

        const result = await pool.query(query, [id, store_id]);

        return result.rows[0] || null;
    }

    async update(
        id: string,
        data: UpdateStockMovementData,
        store_id: string
    ): Promise<StockMovement | null> {

        const query = `
        UPDATE stock_movements sm
        SET
            movement_type = COALESCE($1, sm.movement_type),
            quantity = COALESCE($2, sm.quantity),
            reason = COALESCE($3, sm.reason)
        FROM inventory_batches ib
        WHERE sm.id = $4
          AND sm.batch_id = ib.id
          AND ib.store_id = $5
        RETURNING sm.*;
    `;

        const values = [
            data.movement_type ?? null,
            data.quantity ?? null,
            data.reason ?? null,
            id,
            store_id
        ];

        const result = await pool.query(query, values);

        return result.rows[0] || null;
    }

    async delete(id: string, store_id: string): Promise<boolean> {

        const query = `
        DELETE FROM stock_movements sm
        USING inventory_batches ib
        WHERE sm.id = $1
          AND sm.batch_id = ib.id
          AND ib.store_id = $2;
    `;

        const result = await pool.query(query, [id, store_id]);

        return (result.rowCount ?? 0) > 0;
    }

}
export default new StockMovementRepository();