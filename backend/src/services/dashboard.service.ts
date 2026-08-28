import dashboardRepository from "../repositories/dashboard.repository";
import saleItemRepository from "../repositories/saleItem.repository";
import { DashboardStats } from "../models/dashboard.model";

class DashboardService {

    async getDashboardStats(storeId: string): Promise<DashboardStats> {

        return await dashboardRepository.getDashboardStats(storeId);

    }

    async getLowStockProducts(storeId: string) {

        return await dashboardRepository.getLowStockProducts(
            storeId
        );

    }

    async getExpiringSoonCount(storeId: string) {

        return await dashboardRepository.getExpiringSoonCount(
            storeId
        );

    }

    async getRecentActivity(storeId: string) {

        return await dashboardRepository.getRecentActivity(
            storeId
        );

    }

    async getTopSellingProduct(storeId: string) {
        return await saleItemRepository.getTopSellingProduct(storeId);
    }

}

export default new DashboardService();