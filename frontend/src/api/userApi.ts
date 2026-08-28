import apiClient from "./apiClient";

// Get currently logged-in ShelfLife user
export const getCurrentUser = async () => {
    const response = await apiClient.get("/users/me");
    
    // The backend uses ApiResponse which wraps data in a 'data' property.
    // response.data is the ApiResponse object: { success, message, data }
    // We need to return response.data.data to get the actual User object.
    return response.data.data;
};