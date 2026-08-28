import pool from "../config/db";
import { DashboardStats } from "../models/dashboard.model";

class DashboardRepository {

    async getDashboardStats(storeId: string) {

        const query = `
            SELECT
                (SELECT COUNT(*) FROM products WHERE store_id = $1) AS total_products,

                (SELECT COALESCE(SUM(remaining_quantity), 0) FROM inventory_batches WHERE store_id = $1 AND status = 'IN_STOCK') AS total_stock,

                (SELECT COALESCE(SUM(total_amount), 0) FROM sales WHERE store_id = $1 AND DATE(sale_date) = CURRENT_DATE) AS today_sales,

                (SELECT COALESCE(SUM(total_amount), 0) FROM purchase_orders WHERE store_id = $1 AND DATE(order_date) = CURRENT_DATE) AS today_purchases,

                (SELECT COALESCE(SUM(cost_loss), 0) FROM waste_records WHERE store_id = $1 AND DATE(disposed_at) = CURRENT_DATE) AS today_waste,

                (SELECT COUNT(*) FROM (
                    SELECT p.id, COALESCE(p.reorder_point, 0) as rp, COALESCE(SUM(ib.remaining_quantity), 0) as total_qty
                    FROM products p
                    LEFT JOIN inventory_batches ib ON p.id = ib.product_id AND ib.status = 'IN_STOCK'
                    WHERE p.store_id = $1
                    GROUP BY p.id
                ) t WHERE total_qty > 0 AND total_qty <= rp) AS low_stock_products,

                (SELECT COUNT(*) FROM (
                    SELECT p.id, COALESCE(SUM(ib.remaining_quantity), 0) as total_qty
                    FROM products p
                    LEFT JOIN inventory_batches ib ON p.id = ib.product_id AND ib.status = 'IN_STOCK'
                    WHERE p.store_id = $1
                    GROUP BY p.id
                ) t WHERE total_qty = 0) AS out_of_stock_products,

                (SELECT COUNT(*) FROM (
                    SELECT p.id, COALESCE(p.reorder_point, 0) as rp, COALESCE(SUM(ib.remaining_quantity), 0) as total_qty
                    FROM products p
                    LEFT JOIN inventory_batches ib ON p.id = ib.product_id AND ib.status = 'IN_STOCK'
                    WHERE p.store_id = $1
                    GROUP BY p.id
                ) t WHERE total_qty > rp) AS healthy_products
        `;

        const result = await pool.query(query, [storeId]);

        return {
            total_products: Number(result.rows[0].total_products),
            total_stock: Number(result.rows[0].total_stock),
            today_sales: Number(result.rows[0].today_sales),
            today_purchases: Number(result.rows[0].today_purchases),
            today_waste: Number(result.rows[0].today_waste),
            low_stock_products: Number(result.rows[0].low_stock_products),
            out_of_stock_products: Number(result.rows[0].out_of_stock_products),
            healthy_products: Number(result.rows[0].healthy_products),
        };
    }

    async getTopProductsByStock(storeId: string) {

        const query = `
            SELECT
                ib.product_id,
                p.name AS product_name,
                SUM(ib.remaining_quantity) AS stock_level
            FROM inventory_batches ib
            JOIN products p
                ON ib.product_id = p.id
            WHERE ib.store_id = $1
            GROUP BY
                ib.product_id,
                p.name
            ORDER BY stock_level DESC
            LIMIT 5;
        `;

        const result = await pool.query(
            query,
            [storeId]
        );

        return result.rows;
    }

    async getLowStockProducts(storeId: string) {

        const query = `
            SELECT
                ib.product_id,
                p.name AS product_name,
                SUM(ib.remaining_quantity) AS current_stock,
                p.reorder_point AS minimum_stock_level
            FROM inventory_batches ib
            JOIN products p
                ON ib.product_id = p.id
            WHERE ib.store_id = $1
            GROUP BY
                ib.product_id,
                p.name,
                p.reorder_point
            HAVING SUM(ib.remaining_quantity) <= p.reorder_point
            ORDER BY current_stock ASC;
        `;

        const result = await pool.query(
            query,
            [storeId]
        );

        return result.rows;
    }

    async getExpiringSoonCount(storeId: string) {

        const query = `
            SELECT COUNT(*) AS count
            FROM inventory_batches
            WHERE store_id = $1
            AND expiry_date >= CURRENT_DATE
            AND expiry_date <= CURRENT_DATE + INTERVAL '7 days';
        `;

        const result = await pool.query(
            query,
            [storeId]
        );

        return Number(result.rows[0].count);
    }

    async getRecentActivity(store_id: string): Promise<any[]> {
        
        // Fetch recent sales
        const salesQuery = `
            SELECT 'SALE' as type, id, total_amount as amount, sale_date as date
            FROM sales
            WHERE store_id = $1
            ORDER BY sale_date DESC
            LIMIT 5;
        `;
        const sales = await pool.query(salesQuery, [store_id]);

        // Fetch recent purchase orders
        const poQuery = `
            SELECT 'PURCHASE_ORDER' as type, id, total_amount as amount, order_date as date
            FROM purchase_orders
            WHERE store_id = $1
            ORDER BY order_date DESC
            LIMIT 5;
        `;
        const pos = await pool.query(poQuery, [store_id]);

        // Fetch recent stock movements
        const smQuery = `
            SELECT 'STOCK_MOVEMENT' as type, sm.id, sm.quantity as amount, sm.created_at as date, sm.movement_type as metadata
            FROM stock_movements sm
            JOIN inventory_batches ib ON sm.batch_id = ib.id
            WHERE ib.store_id = $1
            ORDER BY sm.created_at DESC
            LIMIT 5;
        `;
        const sms = await pool.query(smQuery, [store_id]);

        // Fetch recent waste records
        const wasteQuery = `
            SELECT 'WASTE' as type, id, quantity as amount, disposed_at as date, reason as metadata
            FROM waste_records
            WHERE store_id = $1
            ORDER BY disposed_at DESC
            LIMIT 5;
        `;
        const wastes = await pool.query(wasteQuery, [store_id]);

        const allActivities = [
            ...sales.rows,
            ...pos.rows,
            ...sms.rows,
            ...wastes.rows
        ];

        // Sort by date DESC
        allActivities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        return allActivities.slice(0, 5);
    }

}

export default new DashboardRepository();