import axios from "axios";

const ML_SERVICE_URL =
    process.env.ML_SERVICE_URL || "http://127.0.0.1:8001";

interface ForecastResponse {
    success: boolean;
    historical_data?: number[];
    average_daily_sales?: number;
    forecast_days?: number;
    forecast?: {
        day: number;
        predicted_quantity: number;
    }[];
    message?: string;
}

class MLService {

    async generateDemandForecast(
        salesData: number[],
        forecastDays: number = 7
    ): Promise<ForecastResponse> {

        try {

            const response = await axios.post(
                `${ML_SERVICE_URL}/forecast/`,
                {
                    sales_data: salesData,
                    forecast_days: forecastDays
                }
            );

            return response.data;

        } catch (error: any) {

            console.error(
                "ML Service Error:",
                error.response?.data || error.message
            );

            throw new Error(
                "Unable to generate demand forecast"
            );
        }
    }
}

export default new MLService();