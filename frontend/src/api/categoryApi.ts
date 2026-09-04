import apiClient from "./apiClient";

export const getAllCategories = async (storeId: string) => {
    const response = await apiClient.get(`/categories?store_id=${storeId}`);
    return response.data;
};
