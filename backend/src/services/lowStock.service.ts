import lowStockRepository from "../repositories/lowStock.repository";
import { LowStockProduct } from "../models/lowStock.model";

class LowStockService {

    async getLowStockProducts(store_id: string): Promise<LowStockProduct[]> {

        return await lowStockRepository.findLowStockProducts(store_id);

    }

}

export default new LowStockService();