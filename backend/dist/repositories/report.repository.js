"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
class ReportRepository {
    async getSalesReport(startDate, endDate, store_id) {
        const query = `
            SELECT
                COUNT(*) AS total_sales,
                COALESCE(SUM(total_amount), 0) AS total_revenue
            FROM sales
            WHERE sale_date BETWEEN $1 AND $2
              AND store_id = $3;
        `;
        const result = await db_1.default.query(query, [
            startDate,
            endDate,
            store_id
        ]);
        return {
            total_sales: Number(result.rows[0].total_sales),
            total_revenue: Number(result.rows[0].total_revenue),
        };
    }
    async getPurchaseReport(startDate, endDate, store_id) {
        const query = `
        SELECT
            COUNT(*) AS total_purchase_orders,
            COALESCE(SUM(total_amount), 0) AS total_purchase_amount
        FROM purchase_orders
        WHERE order_date BETWEEN $1 AND $2
          AND store_id = $3;
    `;
        const result = await db_1.default.query(query, [
            startDate,
            endDate,
            store_id
        ]);
        return {
            total_purchase_orders: Number(result.rows[0].total_purchase_orders),
            total_purchase_amount: Number(result.rows[0].total_purchase_amount),
        };
    }
    async getInventoryReport(store_id) {
        const query = `
        SELECT
            COUNT(*) AS total_batches,
            COALESCE(SUM(remaining_quantity), 0) AS total_quantity,
            COALESCE(
                SUM(remaining_quantity * buying_price),
                0
            ) AS total_inventory_value
        FROM inventory_batches
        WHERE status = 'IN_STOCK'
          AND store_id = $1;
    `;
        const result = await db_1.default.query(query, [store_id]);
        return {
            total_batches: Number(result.rows[0].total_batches),
            total_quantity: Number(result.rows[0].total_quantity),
            total_inventory_value: Number(result.rows[0].total_inventory_value),
        };
    }
    async getDashboardSummary(store_id) {
        const query = `
        SELECT
            (SELECT COUNT(*) FROM products WHERE store_id = $1) AS total_products,

            (SELECT COUNT(*) FROM categories WHERE store_id = $1) AS total_categories,

            (SELECT COUNT(*) FROM suppliers WHERE store_id = $1) AS total_suppliers,

            (SELECT COUNT(*) FROM inventory_batches
             WHERE status = 'IN_STOCK' AND store_id = $1) AS total_batches,

            (SELECT COALESCE(SUM(remaining_quantity),0)
             FROM inventory_batches
             WHERE status = 'IN_STOCK' AND store_id = $1) AS total_quantity,

            (SELECT COALESCE(
                SUM(remaining_quantity * buying_price),0)
             FROM inventory_batches
             WHERE status = 'IN_STOCK' AND store_id = $1) AS inventory_value,

            (SELECT COUNT(*)
             FROM inventory_batches
             WHERE remaining_quantity <= 10
             AND status = 'IN_STOCK' AND store_id = $1) AS low_stock_products,

            (SELECT COUNT(*)
             FROM inventory_batches
             WHERE expiry_date BETWEEN CURRENT_DATE
             AND CURRENT_DATE + INTERVAL '7 days'
             AND status='IN_STOCK' AND store_id = $1) AS expiring_products,

            (SELECT COUNT(*)
             FROM inventory_batches
             WHERE expiry_date < CURRENT_DATE
             AND remaining_quantity > 0 AND store_id = $1) AS expired_products;
    `;
        const result = await db_1.default.query(query, [store_id]);
        return {
            total_products: Number(result.rows[0].total_products),
            total_categories: Number(result.rows[0].total_categories),
            total_suppliers: Number(result.rows[0].total_suppliers),
            total_batches: Number(result.rows[0].total_batches),
            total_quantity: Number(result.rows[0].total_quantity),
            inventory_value: Number(result.rows[0].inventory_value),
            low_stock_products: Number(result.rows[0].low_stock_products),
            expiring_products: Number(result.rows[0].expiring_products),
            expired_products: Number(result.rows[0].expired_products),
        };
    }
    async getSalesTrend(startDate, endDate, store_id) {
        const query = `
            SELECT
                DATE(sale_date) AS date,
                COALESCE(SUM(total_amount), 0) AS revenue
            FROM sales
            WHERE sale_date BETWEEN $1 AND $2
              AND store_id = $3
            GROUP BY DATE(sale_date)
            ORDER BY DATE(sale_date) ASC;
        `;
        const result = await db_1.default.query(query, [
            startDate,
            endDate,
            store_id
        ]);
        return result.rows.map((row) => ({
            date: row.date,
            revenue: Number(row.revenue),
        }));
    }
}
exports.default = new ReportRepository();
