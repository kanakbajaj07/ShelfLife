"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const lowStock_repository_1 = __importDefault(require("../repositories/lowStock.repository"));
class LowStockService {
    async getLowStockProducts(store_id) {
        return await lowStock_repository_1.default.findLowStockProducts(store_id);
    }
}
exports.default = new LowStockService();
