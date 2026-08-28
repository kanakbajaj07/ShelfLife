import productRepository from "../repositories/product.repository";
import AppError from "../utils/AppError";
import {
    CreateProductData,
    UpdateProductData,
} from "../models/product.model";

class ProductService {

    async createProduct(data: CreateProductData) {

        if (!data) {
            throw new AppError("Request body is missing or empty", 400);
        }

        if (!data.store_id) {
            throw new AppError("Store ID is required", 400);
        }

        if (!data.name || data.name.trim() === "") {
            throw new AppError("Product name is required", 400);
        }

        if (!data.sku || data.sku.trim() === "") {
            throw new AppError("SKU is required", 400);
        }

        if (!data.unit || data.unit.trim() === "") {
            throw new AppError("Unit is required", 400);
        }

        if (!data.shelf_life_days) {
            throw new AppError("Shelf life is required", 400);
        }

        const skuExists = await productRepository.existsBySku(data.sku, data.store_id);

        if (skuExists) {
            throw new AppError("SKU already exists", 409);
        }

        if (data.barcode) {
            const barcodeExists = await productRepository.existsByBarcode(
                data.barcode,
                data.store_id
            );

            if (barcodeExists) {
                throw new AppError("Barcode already exists", 409);
            }
        }

        return await productRepository.create(data);
    }

    async getAllProducts(store_id: string) {

        if (!store_id) {
            throw new AppError("Store ID is required", 400);
        }

        return await productRepository.findAll(store_id);
    }

    async getProductById(id: string, store_id: string) {

        if (!id) {
            throw new AppError("Product ID is required", 400);
        }

        const product = await productRepository.findById(id, store_id);

        if (!product) {
            throw new AppError("Product not found", 404);
        }

        return product;
    }

    async updateProduct(
        id: string,
        data: UpdateProductData,
        store_id: string
    ) {

        if (!id) {
            throw new AppError("Product ID is required", 400);
        }

        const product = await productRepository.update(id, data, store_id);

        if (!product) {
            throw new AppError("Product not found", 404);
        }

        return product;
    }

    async deleteProduct(id: string, store_id: string) {

        if (!id) {
            throw new AppError("Product ID is required", 400);
        }

        const product = await productRepository.softDelete(id, store_id);

        if (!product) {
            throw new AppError("Product not found", 404);
        }

        return product;
    }


}
export default new ProductService();