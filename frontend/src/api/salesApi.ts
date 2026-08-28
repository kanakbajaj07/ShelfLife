import apiClient from "./apiClient";

// Get all sales for a store
export const getSales = async (storeId: string) => {
    const response = await apiClient.get(
        `/sales?store_id=${storeId}`
    );

    return response.data.data;
};


// Get one sale by ID
export const getSaleById = async (id: string) => {
    const response = await apiClient.get(
        `/sales/${id}`
    );

    return response.data.data;
};


// Create a new sale
export const createSale = async (data: any) => {
    const response = await apiClient.post(
        "/sales",
        data
    );

    return response.data.data;
};