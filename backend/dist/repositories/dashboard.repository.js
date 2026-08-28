"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
class DashboardRepository {
    async getDashboardStats(storeId) {
        const query = `
            SELECT

                (SELECT COUNT(*) FROM products WHERE store_id = $1) AS total_products,

                (SELECT COUNT(*) FROM categories WHERE store_id = $1) AS total_categories,

                (SELECT COUNT(*) FROM suppliers WHERE store_id = $1) AS total_suppliers,

                (SELECT COUNT(*) FROM purchase_orders WHERE store_id = $1) AS total_purchase_orders,

                (SELECT COUNT(*) FROM inventory_batches WHERE store_id = $1) AS total_inventory_batches,

                (
                    SELECT COUNT(*)
                    FROM inventory_batches
                    WHERE remaining_quantity <= 10
                      AND store_id = $1
                ) AS low_stock_products,

                (
                    SELECT COUNT(*)
                    FROM inventory_batches
                    WHERE expiry_date < CURRENT_DATE
                      AND store_id = $1
                ) AS expired_products,

                (
                    SELECT COUNT(*)
                    FROM inventory_batches
                    WHERE expiry_date BETWEEN CURRENT_DATE
                    AND CURRENT_DATE + INTERVAL '7 days'
                    AND store_id = $1
                ) AS expiring_soon_products;
        `;
        const result = await db_1.default.query(query, [storeId]);
        return {
            total_products: Number(result.rows[0].total_products),
            total_categories: Number(result.rows[0].total_categories),
            total_suppliers: Number(result.rows[0].total_suppliers),
            total_purchase_orders: Number(result.rows[0].total_purchase_orders),
            total_inventory_batches: Number(result.rows[0].total_inventory_batches),
            low_stock_products: Number(result.rows[0].low_stock_products),
            expired_products: Number(result.rows[0].expired_products),
            expiring_soon_products: Number(result.rows[0].expiring_soon_products),
        };
    }
    async getTopProductsByStock(storeId) {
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
        const result = await db_1.default.query(query, [storeId]);
        return result.rows;
    }
    async getLowStockProducts(storeId) {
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
        const result = await db_1.default.query(query, [storeId]);
        return result.rows;
    }
    async getExpiringSoonCount(storeId) {
        const query = `
            SELECT COUNT(*) AS count
            FROM inventory_batches
            WHERE store_id = $1
            AND expiry_date >= CURRENT_DATE
            AND expiry_date <= CURRENT_DATE + INTERVAL '7 days';
        `;
        const result = await db_1.default.query(query, [storeId]);
        return Number(result.rows[0].count);
    }
    async getRecentActivity(store_id) {
        // Fetch recent sales
        const salesQuery = `
            SELECT 'SALE' as type, id, total_amount as amount, sale_date as date
            FROM sales
            WHERE store_id = $1
            ORDER BY sale_date DESC
            LIMIT 5;
        `;
        const sales = await db_1.default.query(salesQuery, [store_id]);
        // Fetch recent purchase orders
        const poQuery = `
            SELECT 'PURCHASE_ORDER' as type, id, total_amount as amount, order_date as date
            FROM purchase_orders
            WHERE store_id = $1
            ORDER BY order_date DESC
            LIMIT 5;
        `;
        const pos = await db_1.default.query(poQuery, [store_id]);
        // Fetch recent stock movements
        const smQuery = `
            SELECT 'STOCK_MOVEMENT' as type, sm.id, sm.quantity as amount, sm.created_at as date, sm.movement_type as metadata
            FROM stock_movements sm
            JOIN inventory_batches ib ON sm.batch_id = ib.id
            WHERE ib.store_id = $1
            ORDER BY sm.created_at DESC
            LIMIT 5;
        `;
        const sms = await db_1.default.query(smQuery, [store_id]);
        const allActivities = [
            ...sales.rows,
            ...pos.rows,
            ...sms.rows
        ];
        // Sort by date DESC
        allActivities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        return allActivities.slice(0, 5);
    }
}
exports.default = new DashboardRepository();
