"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const connection_1 = __importStar(require("../database/connection"));
const crypto_1 = __importDefault(require("crypto"));
async function seed() {
    await (0, connection_1.connectDB)();
    const client = await connection_1.default.connect();
    try {
        await client.query("BEGIN");
        // Find all products
        const productRes = await client.query("SELECT id, store_id, name FROM products");
        if (productRes.rows.length === 0) {
            console.log("No products found! Please create a product first.");
            process.exit(0);
        }
        let totalSalesAdded = 0;
        for (const product of productRes.rows) {
            const productId = product.id;
            const storeId = product.store_id;
            const productName = product.name;
            console.log(`Seeding data for product: ${productName} (ID: ${productId})...`);
            let salesAdded = 0;
            // Generate 30 days of sales
            for (let i = 30; i >= 1; i--) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                const quantity = Math.floor(Math.random() * 20) + 5; // 5 to 24 units sold
                const unitPrice = 10.00;
                const totalAmount = quantity * unitPrice;
                const saleId = crypto_1.default.randomUUID();
                const saleNumber = `SALE-MOCK-${Date.now()}-${i}-${Math.floor(Math.random() * 1000)}`;
                // Insert Sale
                await client.query(`INSERT INTO sales (id, store_id, sale_number, sale_date, subtotal, discount_amount, tax_amount, total_amount, status)
                     VALUES ($1, $2, $3, $4, $5, 0, 0, $6, 'COMPLETED')`, [saleId, storeId, saleNumber, date, totalAmount, totalAmount]);
                // Insert Sale Item
                const saleItemId = crypto_1.default.randomUUID();
                await client.query(`INSERT INTO sale_items (id, sale_id, product_id, quantity, unit_price, discount_percent, total_price)
                     VALUES ($1, $2, $3, $4, $5, 0, $6)`, [saleItemId, saleId, productId, quantity, unitPrice, totalAmount]);
                salesAdded++;
                totalSalesAdded++;
            }
        }
        await client.query("COMMIT");
        console.log(`Successfully seeded a total of ${totalSalesAdded} fake sales records across all products!`);
    }
    catch (e) {
        await client.query("ROLLBACK");
        console.error("Error seeding:", e);
    }
    finally {
        client.release();
        process.exit(0);
    }
}
seed();
