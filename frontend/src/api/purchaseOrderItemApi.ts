import axiosInstance from "./apiClient";


// Create a purchase order item
export const createPurchaseOrderItem = async (data: any) => {

    const response = await axiosInstance.post(
        "/purchase-order-items",
        data
    );

    return response.data.data;
};


// Get all purchase order items for a specific order
export const getPurchaseOrderItems = async (purchaseOrderId: string) => {

    const response = await axiosInstance.get(
        `/purchase-order-items?purchase_order_id=${purchaseOrderId}`
    );

    return response.data.data;
};


// Get one purchase order item by ID
export const getPurchaseOrderItemById = async (id: string) => {

    const response = await axiosInstance.get(
        `/purchase-order-items/${id}`
    );

    return response.data.data;
};


// Update a purchase order item
export const updatePurchaseOrderItem = async (
    id: string,
    data: any
) => {

    const response = await axiosInstance.put(
        `/purchase-order-items/${id}`,
        data
    );

    return response.data.data;
};


// Delete a purchase order item
export const deletePurchaseOrderItem = async (id: string) => {

    const response = await axiosInstance.delete(
        `/purchase-order-items/${id}`
    );

    return response.data;
};