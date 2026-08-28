import pool from "../config/db";
import { ExpiringProduct } from "../models/expiringProduct.model";

class ExpiringProductRepository {

    async findExpiringProducts(store_id: string): Promise<ExpiringProduct[]> {

        const query = `
            SELECT
                p.id AS product_id,
                p.name AS product_name,

                ib.id AS batch_id,
                ib.batch_number,
                ib.remaining_quantity,
                ib.expiry_date

            FROM inventory_batches ib

            INNER JOIN products p
                ON ib.product_id = p.id

            WHERE
                ib.expiry_date BETWEEN CURRENT_DATE
                AND CURRENT_DATE + INTERVAL '7 days'

                AND ib.remaining_quantity > 0

                AND ib.status = 'IN_STOCK'
                
                AND ib.store_id = $1

            ORDER BY
                ib.expiry_date ASC;
        `;

        const result = await pool.query(query, [store_id]);

        return result.rows;
    }

}

export default new ExpiringProductRepository();