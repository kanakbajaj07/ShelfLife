import axiosInstance from "./apiClient";


// Get all purchase orders for a store
export const getPurchaseOrders = async (storeId: string) => {

    const response = await axiosInstance.get(
        `/purchase-orders?store_id=${storeId}`
    );

    return response.data.data;
};


// Get one purchase order by ID
export const getPurchaseOrderById = async (id: string) => {

    const response = await axiosInstance.get(
        `/purchase-orders/${id}`
    );

    return response.data.data;
};


// Create a new purchase order
export const createPurchaseOrder = async (data: any) => {

    const response = await axiosInstance.post(
        "/purchase-orders",
        data
    );

    return response.data.data;
};


// Update a purchase order
export const updatePurchaseOrder = async (
    id: string,
    data: any
) => {

    const response = await axiosInstance.put(
        `/purchase-orders/${id}`,
        data
    );

    return response.data.data;
};


// Delete a purchase order
export const deletePurchaseOrder = async (id: string) => {

    const response = await axiosInstance.delete(
        `/purchase-orders/${id}`
    );

    return response.data;
};


// Receive a purchase order
export const receivePurchaseOrder = async (
    id: string,
    data: any
) => {

    const response = await axiosInstance.post(
        `/purchase-orders/${id}/receive`,
        data
    );

    return response.data.data;
};