import expiringProductRepository from "../repositories/expiringProduct.repository";
import { ExpiringProduct } from "../models/expiringProduct.model";

class ExpiringProductService {

    async getExpiringProducts(store_id: string): Promise<ExpiringProduct[]> {

        return await expiringProductRepository.findExpiringProducts(store_id);

    }

}

export default new ExpiringProductService();