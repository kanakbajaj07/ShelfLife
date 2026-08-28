"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dashboard_service_1 = __importDefault(require("../services/dashboard.service"));
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const AppError_1 = __importDefault(require("../utils/AppError"));
const apiResponse_1 = __importDefault(require("../utils/apiResponse"));
class DashboardController {
    getDashboardStats = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const dashboard = await dashboard_service_1.default.getDashboardStats(store_id);
        res.status(200).json({
            success: true,
            message: "Dashboard fetched successfully",
            data: dashboard,
        });
    });
    getLowStockProducts = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const products = await dashboard_service_1.default.getLowStockProducts(store_id);
        res.status(200).json(new apiResponse_1.default("Low stock products fetched successfully", products));
    });
    getExpiringSoonCount = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const count = await dashboard_service_1.default.getExpiringSoonCount(store_id);
        res.status(200).json(new apiResponse_1.default("Expiring soon count fetched successfully", { count }));
    });
    getRecentActivity = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const activity = await dashboard_service_1.default.getRecentActivity(store_id);
        res.status(200).json(new apiResponse_1.default("Recent activity fetched successfully", activity));
    });
}
exports.default = new DashboardController();
