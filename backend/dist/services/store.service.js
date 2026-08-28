"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const AppError_1 = __importDefault(require("../utils/AppError"));
const store_repository_1 = __importDefault(require("../repositories/store.repository"));
class StoreService {
    async createStore(name) {
        const createdStore = await store_repository_1.default.create(name);
        return createdStore;
    }
    async getAllStores() {
        const stores = await store_repository_1.default.findAll();
        return stores;
    }
    async getStoreById(id) {
        const store = await store_repository_1.default.findById(id);
        if (!store) {
            throw new AppError_1.default("Store not found", 404);
        }
        return store;
    }
    async updateStore(id, store) {
        const existingStore = await store_repository_1.default.findById(id);
        if (!existingStore) {
            throw new AppError_1.default("Store not found", 404);
        }
        const updatedStore = await store_repository_1.default.update(id, store);
        if (!updatedStore) {
            throw new AppError_1.default("Failed to update store", 500);
        }
        return updatedStore;
    }
    async deleteStore(id) {
        const existingStore = await store_repository_1.default.findById(id);
        if (!existingStore) {
            throw new AppError_1.default("Store not found", 404);
        }
        const deletedStore = await store_repository_1.default.delete(id);
        if (!deletedStore) {
            throw new AppError_1.default("Failed to delete store", 500);
        }
        return deletedStore;
    }
}
exports.default = new StoreService();
