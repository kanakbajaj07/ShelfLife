"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const sale_service_1 = __importDefault(require("../services/sale.service"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class SaleController {
    createSale = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const sale = await sale_service_1.default.createSale({ ...req.body, store_id });
        res.status(201).json({
            success: true,
            message: "Sale created successfully",
            data: sale,
        });
    });
    getAllSales = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const sales = await sale_service_1.default.getAllSales(store_id);
        res.status(200).json({
            success: true,
            message: "Sales fetched successfully",
            data: sales,
        });
    });
    getSaleById = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const sale = await sale_service_1.default.getSaleById(id, store_id);
        res.status(200).json({
            success: true,
            message: "Sale fetched successfully",
            data: sale,
        });
    });
}
exports.default = new SaleController();
