import saleItemRepository from "../repositories/saleItem.repository";
import AppError from "../utils/AppError";
import axios from "axios";

class ForecastService {

    async forecastProduct(
        product_id: string,
        store_id: string,
        forecast_days: number
    ) {

        const salesHistory = await saleItemRepository.getProductSalesHistory(product_id, store_id);

        if (salesHistory.length === 0) {
            throw new AppError("Not enough sales data to generate a forecast for this product.", 400);
        }

        const salesData = salesHistory.map((sale) => Number(sale.quantity));

        try {
            const response = await axios.post(
                "http://127.0.0.1:8000/forecast/",
                {
                    sales_data: salesData,
                    forecast_days: forecast_days
                }
            );

            return response.data;
        } catch (error: any) {
            console.error("Forecast service error:", error.message);
            throw new AppError("The AI Forecast Engine is currently offline. Please start the ML service on port 8000.", 503);
        }
    }
}

export default new ForecastService();