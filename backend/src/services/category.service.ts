import categoryRepository from "../repositories/category.repository";
import { CreateCategoryData, UpdateCategoryData } from "../models/category.model";
import AppError from "../utils/AppError";

class CategoryService {
    async createCategory(data: CreateCategoryData) {
        // Basic Validation
        if (!data.store_id) {
            throw new AppError("Store ID is required", 400);
        }

        if (!data.name || data.name.trim() === "") {
            throw new AppError("Category name is required", 400);
        }

        // Save category
        const category = await categoryRepository.create(data);

        return category;
    }

    async getAllCategories(store_id: string) {
        if (!store_id) {
            throw new AppError("Store ID is required", 400);
        }

        return await categoryRepository.findAll(store_id);
    }

    async getCategoryById(id: string, store_id: string) {
        if (!id) {
            throw new AppError("Category ID is required", 400);
        }

        const category = await categoryRepository.findById(id, store_id);

        if (!category) {
            throw new AppError("Category not found", 404);
        }

        return category;
    }

    async updateCategory(id: string, data: UpdateCategoryData, store_id: string) {
        if (!id) {
            throw new AppError("Category ID is required", 400);
        }

        const category = await categoryRepository.update(id, data, store_id);

        if (!category) {
            throw new AppError("Category not found", 404);
        }

        return category;
    }

    async deleteCategory(id: string, store_id: string) {
        if (!id) {
            throw new AppError("Category ID is required", 400);
        }

        const category = await categoryRepository.softDelete(id, store_id);

        if (!category) {
            throw new AppError("Category not found", 404);
        }

        return category;
    }
}

export default new CategoryService();