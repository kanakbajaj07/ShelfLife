import apiClient from "./apiClient";

// Get all waste records
export const getAllWasteRecords = async (
    storeId: string
) => {

    const response = await apiClient.get(
        `/waste?store_id=${storeId}`
    );

    return response.data;
};


// Get one waste record
export const getWasteRecordById = async (
    id: string
) => {

    const response = await apiClient.get(
        `/waste/${id}`
    );

    return response.data;
};


// Create waste record
export const createWasteRecord = async (
    data: any
) => {

    const response = await apiClient.post(
        "/waste",
        data
    );

    return response.data;
};


// Update waste record
export const updateWasteRecord = async (
    id: string,
    data: any
) => {

    const response = await apiClient.patch(
        `/waste/${id}`,
        data
    );

    return response.data;
};


// Delete waste record
export const deleteWasteRecord = async (
    id: string
) => {

    const response = await apiClient.delete(
        `/waste/${id}`
    );

    return response.data;
};