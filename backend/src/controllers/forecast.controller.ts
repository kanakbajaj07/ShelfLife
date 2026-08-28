import { Response } from "express";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import forecastService from "../services/forecast.service";
import asyncHandler from "../utils/asyncHandler";
import ApiResponse from "../utils/apiResponse";
import AppError from "../utils/AppError";

class ForecastController {
    generateForecast = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
        const { product_id, forecast_days } = req.body;
        const store_id = req.user?.store_id;

        if (!store_id) {
            throw new AppError("Store not found for user", 400);
        }

        if (!product_id) {
            throw new AppError("product_id is required", 400);
        }

        const result = await forecastService.forecastProduct(
            product_id,
            store_id,
            forecast_days ?? 7
        );

        res
            .status(200)
            .json(new ApiResponse("Forecast generated successfully", result));
    });
}

export default new ForecastController();