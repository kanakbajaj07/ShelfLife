import supplierRepository from "../repositories/supplier.repository";
import AppError from "../utils/AppError";
import {
    CreateSupplierData,
    UpdateSupplierData,
} from "../models/supplier.model";

class SupplierService {

    async createSupplier(data: CreateSupplierData) {

        if (!data.store_id) {
            throw new AppError("Store ID is required", 400);
        }

        if (!data.name || data.name.trim() === "") {
            throw new AppError("Supplier name is required", 400);
        }

        const supplierExists = await supplierRepository.existsByName(
            data.store_id,
            data.name
        );

        if (supplierExists) {
            throw new AppError("Supplier already exists", 409);
        }

        return await supplierRepository.create(data);
    }

    async getAllSuppliers(store_id: string) {

        if (!store_id) {
            throw new AppError("Store ID is required", 400);
        }

        return await supplierRepository.findAll(store_id);
    }

    async getSupplierById(id: string, store_id: string) {

        if (!id) {
            throw new AppError("Supplier ID is required", 400);
        }

        const supplier = await supplierRepository.findById(id, store_id);

        if (!supplier) {
            throw new AppError("Supplier not found", 404);
        }

        return supplier;
    }

    async updateSupplier(
        id: string,
        data: UpdateSupplierData,
        store_id: string
    ) {

        if (!id) {
            throw new AppError("Supplier ID is required", 400);
        }

        const supplier = await supplierRepository.update(id, data, store_id);

        if (!supplier) {
            throw new AppError("Supplier not found", 404);
        }

        return supplier;
    }

    async deleteSupplier(id: string, store_id: string) {

        if (!id) {
            throw new AppError("Supplier ID is required", 400);
        }

        const supplier = await supplierRepository.softDelete(id, store_id);

        if (!supplier) {
            throw new AppError("Supplier not found", 404);
        }

        return supplier;
    }

}

export default new SupplierService();