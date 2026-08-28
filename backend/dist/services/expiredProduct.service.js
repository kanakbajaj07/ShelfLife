"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const expiredProduct_repository_1 = __importDefault(require("../repositories/expiredProduct.repository"));
class ExpiredProductService {
    async getExpiredProducts(store_id) {
        const products = await expiredProduct_repository_1.default.findExpiredProducts(store_id);
        return products;
    }
}
exports.default = new ExpiredProductService();
