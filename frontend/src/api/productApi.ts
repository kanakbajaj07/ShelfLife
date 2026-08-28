import apiClient from "./apiClient";

export const getAllProducts = async (
    storeId: string
) => {
    const response = await apiClient.get(
        `/products?store_id=${storeId}`
    );

    return response.data;
};


export const createProduct = async (
    productData: {
        name: string;
        sku: string;
        barcode?: string;
        unit: string;
        shelf_life_days: number;
        is_perishable: boolean;
        store_id: string;
    }
) => {

    const response = await apiClient.post(
        "/products",
        productData
    );

    return response.data;
};