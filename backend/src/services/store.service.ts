import AppError from "../utils/AppError";
import storeRepository from "../repositories/store.repository";
import { Store } from "../models/store.model";

class StoreService {

    async createStore(
        name: string
    ): Promise<Store> {

        const createdStore = await storeRepository.create(name);

        return createdStore;
    }

async getAllStores(): Promise<Store[]> {

    const stores = await storeRepository.findAll();

    return stores;

}

async getStoreById(
    id: string
): Promise<Store> {

    const store = await storeRepository.findById(id);

    if (!store) {
        throw new AppError("Store not found", 404);
    }

    return store;
}

async updateStore(
    id: string,
    store: Omit<
        Store,
        "id" | "is_active" | "created_at" | "updated_at"
    >
): Promise<Store> {

    const existingStore = await storeRepository.findById(id);

    if (!existingStore) {
        throw new AppError("Store not found", 404);
    }

    const updatedStore = await storeRepository.update(id, store);

    if (!updatedStore) {
        throw new AppError("Failed to update store", 500);
    }

    return updatedStore;
}

async deleteStore(
    id: string
): Promise<Store> {

    const existingStore = await storeRepository.findById(id);

    if (!existingStore) {
        throw new AppError("Store not found", 404);
    }

    const deletedStore = await storeRepository.delete(id);

    if (!deletedStore) {
        throw new AppError("Failed to delete store", 500);
    }

    return deletedStore;
}



}

export default new StoreService();