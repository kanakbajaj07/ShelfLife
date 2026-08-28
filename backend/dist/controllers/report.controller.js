"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const report_service_1 = __importDefault(require("../services/report.service"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class ReportController {
    getSalesReport = (0, asyncHandler_1.default)(async (req, res) => {
        const { startDate, endDate } = req.query;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const report = await report_service_1.default.getSalesReport(startDate, endDate, store_id);
        res.status(200).json({
            success: true,
            message: "Sales report fetched successfully",
            data: report,
        });
    });
    getPurchaseReport = (0, asyncHandler_1.default)(async (req, res) => {
        const { startDate, endDate } = req.query;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const report = await report_service_1.default.getPurchaseReport(startDate, endDate, store_id);
        res.status(200).json({
            success: true,
            message: "Purchase report fetched successfully",
            data: report,
        });
    });
    getInventoryReport = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const report = await report_service_1.default.getInventoryReport(store_id);
        res.status(200).json({
            success: true,
            message: "Inventory report fetched successfully",
            data: report,
        });
    });
    getDashboardSummary = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const summary = await report_service_1.default.getDashboardSummary(store_id);
        res.status(200).json({
            success: true,
            message: "Dashboard summary fetched successfully",
            data: summary,
        });
    });
    getSalesTrend = (0, asyncHandler_1.default)(async (req, res) => {
        const { startDate, endDate } = req.query;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const report = await report_service_1.default.getSalesTrend(startDate, endDate, store_id);
        res.status(200).json({
            success: true,
            message: "Sales trend fetched successfully",
            data: report,
        });
    });
}
exports.default = new ReportController();
