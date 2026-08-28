"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dashboard_repository_1 = __importDefault(require("../repositories/dashboard.repository"));
class DashboardService {
    async getDashboardStats(storeId) {
        return await dashboard_repository_1.default.getDashboardStats(storeId);
    }
    async getLowStockProducts(storeId) {
        return await dashboard_repository_1.default.getLowStockProducts(storeId);
    }
    async getExpiringSoonCount(storeId) {
        return await dashboard_repository_1.default.getExpiringSoonCount(storeId);
    }
    async getRecentActivity(storeId) {
        return await dashboard_repository_1.default.getRecentActivity(storeId);
    }
}
exports.default = new DashboardService();
