"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const apiResponse_1 = __importDefault(require("../utils/apiResponse"));
const store_service_1 = __importDefault(require("../services/store.service"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class StoreController {
    createStore = (0, asyncHandler_1.default)(async (req, res) => {
        const { name } = req.body;
        const store = await store_service_1.default.createStore(name);
        res.status(201).json(new apiResponse_1.default("Store created successfully", store));
    });
    getMyStore = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const store = await store_service_1.default.getStoreById(store_id);
        res.status(200).json(new apiResponse_1.default("Store fetched successfully", store));
    });
    updateMyStore = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const updatedStore = await store_service_1.default.updateStore(store_id, req.body);
        res.status(200).json(new apiResponse_1.default("Store updated successfully", updatedStore));
    });
    getAllStores = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        // Only return the user's own store to enforce isolation
        const store = await store_service_1.default.getStoreById(store_id);
        res.status(200).json(new apiResponse_1.default("Stores fetched successfully", [store]));
    });
    getStoreById = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (id !== store_id) {
            throw new AppError_1.default("You can only access your own store", 403);
        }
        const store = await store_service_1.default.getStoreById(id);
        res.status(200).json(new apiResponse_1.default("Store fetched successfully", store));
    });
    updateStore = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (id !== store_id) {
            throw new AppError_1.default("You can only update your own store", 403);
        }
        const updatedStore = await store_service_1.default.updateStore(id, req.body);
        res.status(200).json(new apiResponse_1.default("Store updated successfully", updatedStore));
    });
    deleteStore = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (id !== store_id) {
            throw new AppError_1.default("You can only delete your own store", 403);
        }
        const deletedStore = await store_service_1.default.deleteStore(id);
        res.status(200).json(new apiResponse_1.default("Store deleted successfully", deletedStore));
    });
}
exports.default = new StoreController();
