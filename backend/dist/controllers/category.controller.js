"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const category_service_1 = __importDefault(require("../services/category.service"));
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const apiResponse_1 = __importDefault(require("../utils/apiResponse"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class CategoryController {
    // Create Category
    createCategory = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const category = await category_service_1.default.createCategory({ ...req.body, store_id });
        res
            .status(201)
            .json(new apiResponse_1.default("Category created successfully", category));
    });
    // Get All Categories
    getAllCategories = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const categories = await category_service_1.default.getAllCategories(store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Categories fetched successfully", categories));
    });
    // Get Category By ID
    getCategoryById = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const category = await category_service_1.default.getCategoryById(id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Category fetched successfully", category));
    });
    // Update Category
    updateCategory = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const category = await category_service_1.default.updateCategory(id, req.body, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Category updated successfully", category));
    });
    // Delete Category (Soft Delete)
    deleteCategory = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        await category_service_1.default.deleteCategory(id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Category deleted successfully"));
    });
}
exports.default = new CategoryController();
