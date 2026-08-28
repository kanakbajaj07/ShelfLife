"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const expiringProduct_repository_1 = __importDefault(require("../repositories/expiringProduct.repository"));
class ExpiringProductService {
    async getExpiringProducts(store_id) {
        return await expiringProduct_repository_1.default.findExpiringProducts(store_id);
    }
}
exports.default = new ExpiringProductService();
