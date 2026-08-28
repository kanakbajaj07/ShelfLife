"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const category_repository_1 = __importDefault(require("../repositories/category.repository"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class CategoryService {
    async createCategory(data) {
        // Basic Validation
        if (!data.store_id) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        if (!data.name || data.name.trim() === "") {
            throw new AppError_1.default("Category name is required", 400);
        }
        // Save category
        const category = await category_repository_1.default.create(data);
        return category;
    }
    async getAllCategories(store_id) {
        if (!store_id) {
            throw new AppError_1.default("Store ID is required", 400);
        }
        return await category_repository_1.default.findAll(store_id);
    }
    async getCategoryById(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Category ID is required", 400);
        }
        const category = await category_repository_1.default.findById(id, store_id);
        if (!category) {
            throw new AppError_1.default("Category not found", 404);
        }
        return category;
    }
    async updateCategory(id, data, store_id) {
        if (!id) {
            throw new AppError_1.default("Category ID is required", 400);
        }
        const category = await category_repository_1.default.update(id, data, store_id);
        if (!category) {
            throw new AppError_1.default("Category not found", 404);
        }
        return category;
    }
    async deleteCategory(id, store_id) {
        if (!id) {
            throw new AppError_1.default("Category ID is required", 400);
        }
        const category = await category_repository_1.default.softDelete(id, store_id);
        if (!category) {
            throw new AppError_1.default("Category not found", 404);
        }
        return category;
    }
}
exports.default = new CategoryService();
