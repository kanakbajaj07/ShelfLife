"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const inventory_service_1 = __importDefault(require("../services/inventory.service"));
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const apiResponse_1 = __importDefault(require("../utils/apiResponse"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class InventoryController {
    createBatch = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const batch = await inventory_service_1.default.createBatch({ ...req.body, store_id });
        res
            .status(201)
            .json(new apiResponse_1.default("Inventory batch created successfully", batch));
    });
    getAllBatches = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const batches = await inventory_service_1.default.getAllBatches(store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Inventory batches fetched successfully", batches));
    });
    getBatchById = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const batch = await inventory_service_1.default.getBatchById(id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Inventory batch fetched successfully", batch));
    });
    updateBatch = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const batch = await inventory_service_1.default.updateBatch(id, req.body, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Inventory batch updated successfully", batch));
    });
    deleteBatch = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        await inventory_service_1.default.deleteBatch(id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Inventory batch deleted successfully"));
    });
    getExpiringSoon = (0, asyncHandler_1.default)(async (req, res) => {
        if (!req.user?.store_id) {
            throw new AppError_1.default("Store ID not found", 400);
        }
        const products = await inventory_service_1.default.getExpiringSoon(req.user.store_id);
        res.status(200).json(new apiResponse_1.default("Expiring products fetched successfully", products));
    });
}
exports.default = new InventoryController();
