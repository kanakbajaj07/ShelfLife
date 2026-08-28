import apiClient from "./apiClient";

export const getAllInventory = async (
    storeId: string
) => {

    const response = await apiClient.get(
        `/inventory-batches?store_id=${storeId}`
    );

    return response.data;
};


export const createInventoryBatch = async (
    inventoryData: {
        product_id: string;
        batch_number: string;
        initial_quantity: number;
        remaining_quantity: number;
        purchase_date: string;
        expiry_date: string;
        store_id: string;
    }
) => {

    const response = await apiClient.post(
        "/inventory-batches",
        inventoryData
    );

    return response.data;
};
export const getInventoryBatchById = async (id: string) => {
    const response = await apiClient.get(`/inventory-batches/${id}`);

    return response.data;
};

export const getExpiringProducts = async () => {

    const response = await apiClient.get(
        "/inventory-batches/expiring-soon"
    );

    return response.data.data;

};