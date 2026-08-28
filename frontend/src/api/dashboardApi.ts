import apiClient from "./apiClient";

export interface DashboardStatsData {
    total_products: number;
    total_stock: number;
    today_sales: number;
    today_purchases: number;
    today_waste: number;
    low_stock_products: number;
    out_of_stock_products: number;
    healthy_products: number;
}

export const getDashboardStats = async (): Promise<DashboardStatsData> => {
    const response = await apiClient.get("/dashboard");
    return response.data.data;
};

export const getLowStockProducts = async () => {
    const response = await apiClient.get("/dashboard/low-stock");
    return response.data.data;
};

export const getRecentActivity = async () => {
    const response = await apiClient.get("/dashboard/recent-activity");
    return response.data.data;
};

export const getTopSellingProduct = async (): Promise<string | null> => {
    const response = await apiClient.get("/dashboard/top-product");
    return response.data.data?.product_id || null;
};