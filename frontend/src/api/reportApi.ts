import apiClient from "./apiClient";

export const getSalesReport = async (startDate: string, endDate: string) => {
    const response = await apiClient.get(`/reports/sales?startDate=${startDate}&endDate=${endDate}`);
    return response.data.data;
};

export const getPurchaseReport = async (startDate: string, endDate: string) => {
    const response = await apiClient.get(`/reports/purchases?startDate=${startDate}&endDate=${endDate}`);
    return response.data.data;
};

export const getInventoryReport = async () => {
    const response = await apiClient.get(`/reports/inventory`);
    return response.data.data;
};

export const getWasteReport = async (startDate: string, endDate: string) => {
    const response = await apiClient.get(`/reports/waste?startDate=${startDate}&endDate=${endDate}`);
    return response.data.data;
};

export const getBusinessSummary = async (startDate: string, endDate: string) => {
    const response = await apiClient.get(`/reports/summary?startDate=${startDate}&endDate=${endDate}`);
    return response.data.data;
};

export const getSalesTrend = async (startDate: string, endDate: string) => {
    const response = await apiClient.get(`/reports/sales?startDate=${startDate}&endDate=${endDate}`);
    return response.data.data.sales_by_date;
};