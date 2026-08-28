import saleService from "./src/services/sale.service";
import pool from "./src/config/db";

async function run() {
    try {
        const sale = await saleService.createSale({
            store_id: "07923fb6-20f1-41cd-80d0-7c371170c609",
            sale_number: "SALE-" + Date.now(),
            payment_method: "CASH",
            items: [{
                product_id: "8df0c553-8eee-4540-ac55-02c88018df67",
                quantity: 1,
                unit_price: 60
            }]
        } as any);
        console.log(sale);
    } catch (e) {
        console.error("TEST ERROR:", e);
    } finally {
        await pool.end();
    }
}

run();
