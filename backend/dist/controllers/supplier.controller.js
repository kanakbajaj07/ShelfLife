"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supplier_service_1 = __importDefault(require("../services/supplier.service"));
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const apiResponse_1 = __importDefault(require("../utils/apiResponse"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class SupplierController {
    createSupplier = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const supplier = await supplier_service_1.default.createSupplier({ ...req.body, store_id });
        res
            .status(201)
            .json(new apiResponse_1.default("Supplier created successfully", supplier));
    });
    getAllSuppliers = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const suppliers = await supplier_service_1.default.getAllSuppliers(store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Suppliers fetched successfully", suppliers));
    });
    getSupplierById = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const supplier = await supplier_service_1.default.getSupplierById(id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Supplier fetched successfully", supplier));
    });
    updateSupplier = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const supplier = await supplier_service_1.default.updateSupplier(id, req.body, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Supplier updated successfully", supplier));
    });
    deleteSupplier = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        await supplier_service_1.default.deleteSupplier(id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Supplier deleted successfully"));
    });
}
exports.default = new SupplierController();
