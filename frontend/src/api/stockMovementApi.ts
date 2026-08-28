import apiClient from "./apiClient";


// Get all stock movements
export const getAllStockMovements = async () => {

    const response = await apiClient.get(
        "/stock-movements"
    );

    return response.data;
};

// Get stock movements for a specific batch
export const getStockMovementsByBatch = async (batchId: string) => {
    const response = await apiClient.get(
        `/stock-movements?batch_id=${batchId}`
    );
    return response.data;
};