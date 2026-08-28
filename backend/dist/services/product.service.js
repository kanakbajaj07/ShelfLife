"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const product_repository_1 = __importDefault(require("../repositories/product.repository"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class ProductService {
    async createProduct(data) {
        if (!data) {
            throw new AppError_1.default("Request body is missing or empty", 400);
        }
        if (!data.store_id) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        if (!data.name || data.name.trim() === "") {
            throw new AppError_1.default("Product name is required", 400);
        }
        if (!data.sku || data.sku.trim() === "") {
            throw new AppError_1.default("SKU is required", 400);
        }
        if (!data.unit || data.unit.trim() === "") {
            throw new AppError_1.default("Unit is required", 400);
        }
        if (!data.shelf_life_days) {
            throw new AppError_1.default("Shelf life is required", 400);
        }
        const skuExists = await product_repository_1.default.existsBySku(data.sku, data.store_id);
        if (skuExists) {
            throw new AppError_1.default("SKU already exists", 409);
        }
        if (data.barcode) {
            const barcodeExists = await product_repository_1.default.existsByBarcode(data.barcode, data.store_id);
            if (barcodeExists) {
                throw new AppError_1.default("Barcode already exists", 409);
            }
        }
        return await product_repository_1.default.create(data);
    }
    async getAllProducts(store_id) {
        if (!store_id) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        return await product_repository_1.default.findAll(store_id);
    }
    async getProductById(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Product ID is required", 400);
        }
        const product = await product_repository_1.default.findById(id, store_id);
        if (!product) {
            throw new AppError_1.default("Product not found", 404);
        }
        return product;
    }
    async updateProduct(id, data, store_id) {
        if (!id) {
            throw new AppError_1.default("Product ID is required", 400);
        }
        const product = await product_repository_1.default.update(id, data, store_id);
        if (!product) {
            throw new AppError_1.default("Product not found", 404);
        }
        return product;
    }
    async deleteProduct(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Product ID is required", 400);
        }
        const product = await product_repository_1.default.softDelete(id, store_id);
        if (!product) {
            throw new AppError_1.default("Product not found", 404);
        }
        return product;
    }
}
exports.default = new ProductService();
