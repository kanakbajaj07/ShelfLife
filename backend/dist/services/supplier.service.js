"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supplier_repository_1 = __importDefault(require("../repositories/supplier.repository"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class SupplierService {
    async createSupplier(data) {
        if (!data.store_id) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        if (!data.name || data.name.trim() === "") {
            throw new AppError_1.default("Supplier name is required", 400);
        }
        const supplierExists = await supplier_repository_1.default.existsByName(data.store_id, data.name);
        if (supplierExists) {
            throw new AppError_1.default("Supplier already exists", 409);
        }
        return await supplier_repository_1.default.create(data);
    }
    async getAllSuppliers(store_id) {
        if (!store_id) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        return await supplier_repository_1.default.findAll(store_id);
    }
    async getSupplierById(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Supplier ID is required", 400);
        }
        const supplier = await supplier_repository_1.default.findById(id, store_id);
        if (!supplier) {
            throw new AppError_1.default("Supplier not found", 404);
        }
        return supplier;
    }
    async updateSupplier(id, data, store_id) {
        if (!id) {
            throw new AppError_1.default("Supplier ID is required", 400);
        }
        const supplier = await supplier_repository_1.default.update(id, data, store_id);
        if (!supplier) {
            throw new AppError_1.default("Supplier not found", 404);
        }
        return supplier;
    }
    async deleteSupplier(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Supplier ID is required", 400);
        }
        const supplier = await supplier_repository_1.default.softDelete(id, store_id);
        if (!supplier) {
            throw new AppError_1.default("Supplier not found", 404);
        }
        return supplier;
    }
}
exports.default = new SupplierService();
