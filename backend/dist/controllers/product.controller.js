"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const product_service_1 = __importDefault(require("../services/product.service"));
const asyncHandler_1 = __importDefault(require("../utils/asyncHandler"));
const apiResponse_1 = __importDefault(require("../utils/apiResponse"));
const AppError_1 = __importDefault(require("../utils/AppError"));
class ProductController {
    createProduct = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const product = await product_service_1.default.createProduct({ ...req.body, store_id });
        res
            .status(201)
            .json(new apiResponse_1.default("Product created successfully", product));
    });
    getAllProducts = (0, asyncHandler_1.default)(async (req, res) => {
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const products = await product_service_1.default.getAllProducts(store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Products fetched successfully", products));
    });
    getProductById = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const product = await product_service_1.default.getProductById(id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Product fetched successfully", product));
    });
    updateProduct = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        const product = await product_service_1.default.updateProduct(id, req.body, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Product updated successfully", product));
    });
    deleteProduct = (0, asyncHandler_1.default)(async (req, res) => {
        const { id } = req.params;
        const store_id = req.user?.store_id;
        if (!store_id) {
            throw new AppError_1.default("Store not found for authenticated user", 400);
        }
        await product_service_1.default.deleteProduct(id, store_id);
        res
            .status(200)
            .json(new apiResponse_1.default("Product deleted successfully"));
    });
}
exports.default = new ProductController();
