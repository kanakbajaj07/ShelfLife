import pool from "../config/db";
import { LowStockProduct } from "../models/lowStock.model";

class LowStockRepository {

    async findLowStockProducts(store_id: string): Promise<LowStockProduct[]> {

        const query = `
            SELECT
                p.id AS product_id,
                p.name AS product_name,
                p.reorder_point,
                ib.id AS batch_id,
                ib.batch_number,
                ib.remaining_quantity,
                ib.initial_quantity,
                ib.expiry_date

            FROM inventory_batches ib

            INNER JOIN products p
                ON ib.product_id = p.id

            WHERE ib.remaining_quantity <= p.reorder_point
            AND ib.status = 'IN_STOCK'
            AND ib.store_id = $1

            ORDER BY
                ib.remaining_quantity ASC,
                ib.expiry_date ASC;
        `;

        const result = await pool.query(query, [store_id]);

        return result.rows;
    }

}

export default new LowStockRepository();