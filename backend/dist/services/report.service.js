"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const AppError_1 = __importDefault(require("../utils/AppError"));
const report_repository_1 = __importDefault(require("../repositories/report.repository"));
class ReportService {
    async getSalesReport(startDate, endDate, store_id) {
        if (!startDate) {
            throw new AppError_1.default("Start Date is required", 400);
        }
        if (!endDate) {
            throw new AppError_1.default("End Date is required", 400);
        }
        if (new Date(startDate) > new Date(endDate)) {
            throw new AppError_1.default("Start Date cannot be after End Date", 400);
        }
        return await report_repository_1.default.getSalesReport(startDate, endDate, store_id);
    }
    async getPurchaseReport(startDate, endDate, store_id) {
        if (!startDate) {
            throw new AppError_1.default("Start Date is required", 400);
        }
        if (!endDate) {
            throw new AppError_1.default("End Date is required", 400);
        }
        return await report_repository_1.default.getPurchaseReport(startDate, endDate, store_id);
    }
    async getInventoryReport(store_id) {
        return await report_repository_1.default.getInventoryReport(store_id);
    }
    async getDashboardSummary(store_id) {
        return await report_repository_1.default.getDashboardSummary(store_id);
    }
    async getSalesTrend(startDate, endDate, store_id) {
        if (!startDate) {
            throw new AppError_1.default("Start Date is required", 400);
        }
        if (!endDate) {
            throw new AppError_1.default("End Date is required", 400);
        }
        if (new Date(startDate) > new Date(endDate)) {
            throw new AppError_1.default("Start Date cannot be after End Date", 400);
        }
        return await report_repository_1.default.getSalesTrend(startDate, endDate, store_id);
    }
}
exports.default = new ReportService();
