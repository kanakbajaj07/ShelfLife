"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const stockMovement_service_1 = __importDefault(require("../services/stockMovement.service"));
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const apiResponse_1 = __importDefault(require("../utils/apiResponse"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class StockMovementController {
    createStockMovement = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const movement = await stockMovement_service_1.default.createStockMovement({ ...req.body, store_id });
        res
            .status(201)
            .json(new apiResponse_1.default("Stock Movement created successfully", movement));
    });
    getAllStockMovements = (0, asyncHandler_1.default)(async (req, res) => {
        const { batch_id } = req.query;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const movements = await stockMovement_service_1.default.getAllStockMovements(batch_id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Stock Movements fetched successfully", movements));
    });
    getStockMovementById = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const movement = await stockMovement_service_1.default.getStockMovementById(id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Stock Movement fetched successfully", movement));
    });
    updateStockMovement = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const movement = await stockMovement_service_1.default.updateStockMovement(id, req.body, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Stock Movement updated successfully", movement));
    });
    deleteStockMovement = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        await stockMovement_service_1.default.deleteStockMovement(id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Stock Movement deleted successfully"));
    });
}
exports.default = new StockMovementController();
