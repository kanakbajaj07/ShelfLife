"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const forecast_service_1 = __importDefault(require("../services/forecast.service"));
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const apiResponse_1 = __importDefault(require("../utils/apiResponse"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class ForecastController {
    generateForecast = (0, asyncHandler_1.default)(async (req, res) => {
        const { product_id, forecast_days } = req.body;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for user", 400);
        }
        if (!product_id) {
            throw new AppError_1.default("product_id is required", 400);
        }
        const result = await forecast_service_1.default.forecastProduct(product_id, store_id, forecast_days ?? 7);
        res
            .status(200)
            .json(new apiResponse_1.default("Forecast generated successfully", result));
    });
}
exports.default = new ForecastController();
