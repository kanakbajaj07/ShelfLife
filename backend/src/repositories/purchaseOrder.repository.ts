import pool from "../config/db";
import { PoolClient } from "pg";
import {
    PurchaseOrder,
    CreatePurchaseOrderData,
    UpdatePurchaseOrderData,
} from "../models/purchaseOrder.model";

class PurchaseOrderRepository {

    async create(
        data: CreatePurchaseOrderData,
        client?: PoolClient
    ): Promise<PurchaseOrder> {

        const query = `
        INSERT INTO purchase_orders (
            store_id,
            supplier_id,
            order_number,
            order_date,
            expected_delivery_date,
            status,
            total_amount,
            notes
        )
        VALUES (
            $1,$2,$3,$4,$5,$6,$7,$8
        )
        RETURNING *;
    `;

        const values = [
            data.store_id,
            data.supplier_id,
            data.order_number,
            data.order_date,
            data.expected_delivery_date ?? null,
            data.status ?? "PENDING",
            data.total_amount ?? null,
            data.notes ?? null,
        ];

        const result = client
            ? await client.query(query, values)
            : await pool.query(query, values);

        return result.rows[0];
    }

    async findAll(store_id: string): Promise<PurchaseOrder[]> {

        const query = `
        SELECT *
        FROM purchase_orders
        WHERE store_id = $1
        ORDER BY created_at DESC;
    `;

        const result = await pool.query(query, [store_id]);

        return result.rows;
    }

    async findById(id: string, store_id: string): Promise<PurchaseOrder | null> {

        const query = `
        SELECT *
        FROM purchase_orders
        WHERE id = $1
          AND store_id = $2;
    `;

        const result = await pool.query(query, [id, store_id]);

        return result.rows[0] || null;
    }

    async update(
        id: string,
        data: UpdatePurchaseOrderData,
        store_id: string
    ): Promise<PurchaseOrder | null> {

        const query = `
        UPDATE purchase_orders
        SET
            supplier_id = COALESCE($1, supplier_id),
            order_number = COALESCE($2, order_number),
            order_date = COALESCE($3, order_date),
            expected_delivery_date = COALESCE($4, expected_delivery_date),
            status = COALESCE($5, status),
            total_amount = COALESCE($6, total_amount),
            notes = COALESCE($7, notes),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $8
          AND store_id = $9
        RETURNING *;
    `;

        const values = [
            data.supplier_id ?? null,
            data.order_number ?? null,
            data.order_date ?? null,
            data.expected_delivery_date ?? null,
            data.status ?? null,
            data.total_amount ?? null,
            data.notes ?? null,
            id,
            store_id,
        ];

        const result = await pool.query(query, values);

        return result.rows[0] || null;
    }

    async delete(id: string, store_id: string): Promise<boolean> {

        const query = `
        DELETE FROM purchase_orders
        WHERE id = $1
          AND store_id = $2;
    `;

        const result = await pool.query(query, [id, store_id]);

        return (result.rowCount ?? 0) > 0;
    }

    async existsByOrderNumber(
        order_number: string,
        store_id: string
    ): Promise<boolean> {

        const query = `
        SELECT 1
        FROM purchase_orders
        WHERE order_number = $1
          AND store_id = $2;
    `;

        const result = await pool.query(query, [order_number, store_id]);

        return (result.rowCount ?? 0) > 0;
    }

    async updateStatus(
        id: string,
        status: string,
        store_id: string,
        client?: PoolClient
    ): Promise<boolean> {

        const query = `
        UPDATE purchase_orders
        SET
            status = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
          AND store_id = $3;
    `;

        const values = [status, id, store_id];

        const result = client
            ? await client.query(query, values)
            : await pool.query(query, values);

        return (result.rowCount ?? 0) > 0;
    }

}

export default new PurchaseOrderRepository();