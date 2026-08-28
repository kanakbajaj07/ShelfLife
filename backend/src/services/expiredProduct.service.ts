import expiredProductRepository from "../repositories/expiredProduct.repository";

class ExpiredProductService {

    async getExpiredProducts(store_id: string) {

        const products =
            await expiredProductRepository.findExpiredProducts(store_id);

        return products;
    }

}

export default new ExpiredProductService();
