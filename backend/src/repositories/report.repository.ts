import pool from "../config/db";
import {
    SalesReport,
    PurchaseReport,
    InventoryReport,
    WasteReport,
    BusinessSummary
} from "../models/salesReport.model";

class ReportRepository {
    async getSalesReport(
        startDate: string,
        endDate: string,
        store_id: string
    ): Promise<SalesReport> {
        
        const summaryQuery = `
            SELECT 
                COUNT(DISTINCT s.id) AS number_of_sales,
                COALESCE(SUM(s.total_amount), 0) AS total_revenue,
                COALESCE(SUM(si.quantity), 0) AS total_quantity_sold
            FROM sales s
            LEFT JOIN sale_items si ON s.id = si.sale_id
            WHERE s.store_id = $1 AND DATE(s.sale_date) BETWEEN $2 AND $3;
        `;
        
        const topProductsQuery = `
            SELECT p.name as product_name, SUM(si.quantity) as quantity 
            FROM sale_items si 
            JOIN sales s ON si.sale_id = s.id 
            JOIN products p ON si.product_id = p.id 
            WHERE s.store_id = $1 AND DATE(s.sale_date) BETWEEN $2 AND $3 
            GROUP BY p.name 
            ORDER BY quantity DESC LIMIT 5;
        `;

        const salesByDateQuery = `
            SELECT DATE(sale_date) as date, SUM(total_amount) as revenue 
            FROM sales 
            WHERE store_id = $1 AND DATE(sale_date) BETWEEN $2 AND $3 
            GROUP BY DATE(sale_date) 
            ORDER BY date ASC;
        `;

        const [summaryRes, topRes, trendRes] = await Promise.all([
            pool.query(summaryQuery, [store_id, startDate, endDate]),
            pool.query(topProductsQuery, [store_id, startDate, endDate]),
            pool.query(salesByDateQuery, [store_id, startDate, endDate])
        ]);

        return {
            total_revenue: Number(summaryRes.rows[0].total_revenue),
            total_quantity_sold: Number(summaryRes.rows[0].total_quantity_sold),
            number_of_sales: Number(summaryRes.rows[0].number_of_sales),
            top_selling_products: topRes.rows.map(r => ({ product_name: r.product_name, quantity: Number(r.quantity) })),
            sales_by_date: trendRes.rows.map(r => ({ date: r.date, revenue: Number(r.revenue) }))
        };
    }

    async getPurchaseReport(
        startDate: string,
        endDate: string,
        store_id: string
    ): Promise<PurchaseReport> {
        
        const summaryQuery = `
            SELECT 
                COUNT(DISTINCT po.id) AS number_of_purchases,
                COALESCE(SUM(po.total_amount), 0) AS total_purchase_amount,
                COALESCE(SUM(poi.quantity), 0) AS total_quantity_purchased
            FROM purchase_orders po
            LEFT JOIN purchase_order_items poi ON po.id = poi.purchase_order_id
            WHERE po.store_id = $1 AND DATE(po.order_date) BETWEEN $2 AND $3;
        `;
        
        const topProductsQuery = `
            SELECT p.name as product_name, SUM(poi.quantity) as quantity 
            FROM purchase_order_items poi 
            JOIN purchase_orders po ON poi.purchase_order_id = po.id 
            JOIN products p ON poi.product_id = p.id 
            WHERE po.store_id = $1 AND DATE(po.order_date) BETWEEN $2 AND $3 
            GROUP BY p.name 
            ORDER BY quantity DESC LIMIT 5;
        `;

        const purchasesByDateQuery = `
            SELECT DATE(order_date) as date, SUM(total_amount) as amount 
            FROM purchase_orders 
            WHERE store_id = $1 AND DATE(order_date) BETWEEN $2 AND $3 
            GROUP BY DATE(order_date) 
            ORDER BY date ASC;
        `;

        const [summaryRes, topRes, trendRes] = await Promise.all([
            pool.query(summaryQuery, [store_id, startDate, endDate]),
            pool.query(topProductsQuery, [store_id, startDate, endDate]),
            pool.query(purchasesByDateQuery, [store_id, startDate, endDate])
        ]);

        return {
            total_purchase_amount: Number(summaryRes.rows[0].total_purchase_amount),
            total_quantity_purchased: Number(summaryRes.rows[0].total_quantity_purchased),
            number_of_purchases: Number(summaryRes.rows[0].number_of_purchases),
            top_purchased_products: topRes.rows.map(r => ({ product_name: r.product_name, quantity: Number(r.quantity) })),
            purchases_by_date: trendRes.rows.map(r => ({ date: r.date, amount: Number(r.amount) }))
        };
    }

    async getInventoryReport(store_id: string): Promise<InventoryReport> {
        const summaryQuery = `
            SELECT
                (SELECT COUNT(*) FROM products WHERE store_id = $1) AS total_products,
                (SELECT COALESCE(SUM(remaining_quantity), 0) FROM inventory_batches WHERE store_id = $1 AND status = 'IN_STOCK') AS total_stock_quantity,
                (SELECT COALESCE(SUM(remaining_quantity * buying_price), 0) FROM inventory_batches WHERE store_id = $1 AND status = 'IN_STOCK') AS inventory_value,
                
                (SELECT COUNT(*) FROM (
                    SELECT p.id, COALESCE(p.reorder_point, 0) as rp, COALESCE(SUM(ib.remaining_quantity), 0) as total_qty
                    FROM products p
                    LEFT JOIN inventory_batches ib ON p.id = ib.product_id AND ib.status = 'IN_STOCK'
                    WHERE p.store_id = $1
                    GROUP BY p.id
                ) t WHERE total_qty > 0 AND total_qty <= rp) AS low_stock_count,

                (SELECT COUNT(*) FROM (
                    SELECT p.id, COALESCE(SUM(ib.remaining_quantity), 0) as total_qty
                    FROM products p
                    LEFT JOIN inventory_batches ib ON p.id = ib.product_id AND ib.status = 'IN_STOCK'
                    WHERE p.store_id = $1
                    GROUP BY p.id
                ) t WHERE total_qty = 0) AS out_of_stock_count
        `;

        const tableQuery = `
            SELECT 
                p.name as product_name, 
                p.sku, 
                COALESCE(SUM(ib.remaining_quantity), 0) as current_stock, 
                COALESCE(p.reorder_point, 0) as minimum_stock,
                CASE 
                    WHEN COALESCE(SUM(ib.remaining_quantity), 0) = 0 THEN 'Out of Stock'
                    WHEN COALESCE(SUM(ib.remaining_quantity), 0) <= COALESCE(p.reorder_point, 0) THEN 'Low Stock'
                    ELSE 'Healthy'
                END as status,
                COALESCE(SUM(ib.remaining_quantity * ib.buying_price), 0) as value
            FROM products p
            LEFT JOIN inventory_batches ib ON p.id = ib.product_id AND ib.status = 'IN_STOCK'
            WHERE p.store_id = $1
            GROUP BY p.name, p.sku, p.reorder_point
            ORDER BY current_stock ASC;
        `;

        const [summaryRes, tableRes] = await Promise.all([
            pool.query(summaryQuery, [store_id]),
            pool.query(tableQuery, [store_id])
        ]);

        return {
            total_products: Number(summaryRes.rows[0].total_products),
            total_stock_quantity: Number(summaryRes.rows[0].total_stock_quantity),
            inventory_value: Number(summaryRes.rows[0].inventory_value),
            low_stock_count: Number(summaryRes.rows[0].low_stock_count),
            out_of_stock_count: Number(summaryRes.rows[0].out_of_stock_count),
            table_data: tableRes.rows.map(r => ({
                product_name: r.product_name,
                sku: r.sku,
                current_stock: Number(r.current_stock),
                minimum_stock: Number(r.minimum_stock),
                status: r.status,
                value: Number(r.value)
            }))
        };
    }

    async getWasteReport(
        startDate: string,
        endDate: string,
        store_id: string
    ): Promise<WasteReport> {
        const summaryQuery = `
            SELECT 
                COALESCE(SUM(quantity), 0) AS total_waste_quantity,
                COALESCE(SUM(cost_loss), 0) AS total_waste_value
            FROM waste_records
            WHERE store_id = $1 AND DATE(disposed_at) BETWEEN $2 AND $3;
        `;
        
        const byProductQuery = `
            SELECT p.name as product_name, SUM(w.quantity) as quantity, SUM(w.cost_loss) as value
            FROM waste_records w 
            JOIN inventory_batches ib ON w.batch_id = ib.id
            JOIN products p ON ib.product_id = p.id 
            WHERE w.store_id = $1 AND DATE(w.disposed_at) BETWEEN $2 AND $3 
            GROUP BY p.name 
            ORDER BY value DESC;
        `;

        const byReasonQuery = `
            SELECT reason, SUM(quantity) as quantity 
            FROM waste_records 
            WHERE store_id = $1 AND DATE(disposed_at) BETWEEN $2 AND $3 
            GROUP BY reason 
            ORDER BY quantity DESC;
        `;

        const byDateQuery = `
            SELECT DATE(disposed_at) as date, SUM(quantity) as quantity 
            FROM waste_records 
            WHERE store_id = $1 AND DATE(disposed_at) BETWEEN $2 AND $3 
            GROUP BY DATE(disposed_at) 
            ORDER BY date ASC;
        `;

        const [summaryRes, prodRes, reasonRes, dateRes] = await Promise.all([
            pool.query(summaryQuery, [store_id, startDate, endDate]),
            pool.query(byProductQuery, [store_id, startDate, endDate]),
            pool.query(byReasonQuery, [store_id, startDate, endDate]),
            pool.query(byDateQuery, [store_id, startDate, endDate])
        ]);

        return {
            total_waste_quantity: Number(summaryRes.rows[0].total_waste_quantity),
            total_waste_value: Number(summaryRes.rows[0].total_waste_value),
            waste_by_product: prodRes.rows.map(r => ({ product_name: r.product_name, quantity: Number(r.quantity), value: Number(r.value) })),
            waste_by_reason: reasonRes.rows.map(r => ({ reason: r.reason, quantity: Number(r.quantity) })),
            waste_by_date: dateRes.rows.map(r => ({ date: r.date, quantity: Number(r.quantity) }))
        };
    }

    async getBusinessSummary(
        startDate: string,
        endDate: string,
        store_id: string
    ): Promise<BusinessSummary> {
        
        const revQuery = `SELECT COALESCE(SUM(total_amount), 0) AS val FROM sales WHERE store_id = $1 AND DATE(sale_date) BETWEEN $2 AND $3;`;
        const purchQuery = `SELECT COALESCE(SUM(total_amount), 0) AS val FROM purchase_orders WHERE store_id = $1 AND DATE(order_date) BETWEEN $2 AND $3;`;
        const wasteQuery = `SELECT COALESCE(SUM(cost_loss), 0) AS val FROM waste_records WHERE store_id = $1 AND DATE(disposed_at) BETWEEN $2 AND $3;`;

        const [revRes, purchRes, wasteRes] = await Promise.all([
            pool.query(revQuery, [store_id, startDate, endDate]),
            pool.query(purchQuery, [store_id, startDate, endDate]),
            pool.query(wasteQuery, [store_id, startDate, endDate])
        ]);

        const total_revenue = Number(revRes.rows[0].val);
        const total_purchase_cost = Number(purchRes.rows[0].val);
        const total_waste_cost = Number(wasteRes.rows[0].val);
        const estimated_profit = total_revenue - total_purchase_cost - total_waste_cost;

        return {
            total_revenue,
            total_purchase_cost,
            total_waste_cost,
            estimated_profit
        };
    }
}

export default new ReportRepository();