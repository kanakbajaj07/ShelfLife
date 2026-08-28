import apiClient from "./apiClient";

export interface ForecastRequest {
    product_id: string;
    forecast_days?: number;
}

export const generateForecast = async (
    product_id: string,
    forecast_days: number = 7
) => {

    const response = await apiClient.post(
        "/forecast",
        {
            product_id,
            forecast_days,
        }
    );

    return response.data.data;
};