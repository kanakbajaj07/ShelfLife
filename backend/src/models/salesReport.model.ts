export interface SalesReport {
    total_revenue: number;
    total_quantity_sold: number;
    number_of_sales: number;
    top_selling_products: { product_name: string; quantity: number }[];
    sales_by_date: { date: string; revenue: number }[];
}

export interface PurchaseReport {
    total_purchase_amount: number;
    total_quantity_purchased: number;
    number_of_purchases: number;
    top_purchased_products: { product_name: string; quantity: number }[];
    purchases_by_date: { date: string; amount: number }[];
}

export interface InventoryReport {
    total_products: number;
    total_stock_quantity: number;
    inventory_value: number;
    low_stock_count: number;
    out_of_stock_count: number;
    table_data: { product_name: string; sku: string; current_stock: number; minimum_stock: number; status: string; value: number }[];
}

export interface WasteReport {
    total_waste_quantity: number;
    total_waste_value: number;
    waste_by_product: { product_name: string; quantity: number; value: number }[];
    waste_by_reason: { reason: string; quantity: number }[];
    waste_by_date: { date: string; quantity: number }[];
}

export interface BusinessSummary {
    total_revenue: number;
    total_purchase_cost: number;
    total_waste_cost: number;
    estimated_profit: number;
}
