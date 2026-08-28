"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
class ExpiringProductRepository {
    async findExpiringProducts(store_id) {
        const query = `
            SELECT
                p.id AS product_id,
                p.name AS product_name,

                ib.id AS batch_id,
                ib.batch_number,
                ib.remaining_quantity,
                ib.expiry_date

            FROM inventory_batches ib

            INNER JOIN products p
                ON ib.product_id = p.id

            WHERE
                ib.expiry_date BETWEEN CURRENT_DATE
                AND CURRENT_DATE + INTERVAL '7 days'

                AND ib.remaining_quantity > 0

                AND ib.status = 'IN_STOCK'
                
                AND ib.store_id = $1

            ORDER BY
                ib.expiry_date ASC;
        `;
        const result = await db_1.default.query(query, [store_id]);
        return result.rows;
    }
}
exports.default = new ExpiringProductRepository();
