"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const expiredProduct_service_1 = __importDefault(require("../services/expiredProduct.service"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class ExpiredProductController {
    getExpiredProducts = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const products = await expiredProduct_service_1.default.getExpiredProducts(store_id);
        res.status(200).json({
            success: true,
            message: "Expired products fetched successfully",
            data: products,
        });
    });
}
exports.default = new ExpiredProductController();
