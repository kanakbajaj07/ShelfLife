"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const lowStock_service_1 = __importDefault(require("../services/lowStock.service"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class LowStockController {
    getLowStockProducts = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const products = await lowStock_service_1.default.getLowStockProducts(store_id);
        res.status(200).json({
            success: true,
            message: "Low stock products fetched successfully",
            data: products,
        });
    });
}
exports.default = new LowStockController();
