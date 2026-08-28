import apiClient from "./apiClient";

export const getAllSuppliers = async (storeId: string) => {
    const response = await apiClient.get(
        `/suppliers?store_id=${storeId}`
    );

    return response.data.data;
};
