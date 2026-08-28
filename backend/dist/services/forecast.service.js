"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const saleItem_repository_1 = __importDefault(require("../repositories/saleItem.repository"));
const AppError_1 = __importDefault(require("../utils/AppError"));
const axios_1 = __importDefault(require("axios"));
class ForecastService {
    async forecastProduct(product_id, store_id, forecast_days) {
        const salesHistory = await saleItem_repository_1.default.getProductSalesHistory(product_id, store_id);
        if (salesHistory.length === 0) {
            throw new AppError_1.default("Not enough sales data to generate a forecast for this product.", 400);
        }
        const salesData = salesHistory.map((sale) => Number(sale.quantity));
        const response = await axios_1.default.post("http://127.0.0.1:8001/forecast/", {
            sales_data: salesData,
            forecast_days: forecast_days
        });
        return response.data;
    }
}
exports.default = new ForecastService();
