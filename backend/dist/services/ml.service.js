"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const axios_1 = __importDefault(require("axios"));
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://127.0.0.1:8001";
class MLService {
    async generateDemandForecast(salesData, forecastDays = 7) {
        try {
            const response = await axios_1.default.post(`${ML_SERVICE_URL}/forecast/`, {
                sales_data: salesData,
                forecast_days: forecastDays
            });
            return response.data;
        }
        catch (error) {
            console.error("ML Service Error:", error.response?.data || error.message);
            throw new Error("Unable to generate demand forecast");
        }
    }
}
exports.default = new MLService();
