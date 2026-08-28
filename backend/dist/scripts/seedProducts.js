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
const NEW_PRODUCTS = [
    { name: "Whole Wheat Bread", unit: "loaf", shelf_life_days: 7, is_perishable: true },
    { name: "Farm Fresh Eggs", unit: "dozen", shelf_life_days: 21, is_perishable: true },
    { name: "Cheddar Cheese", unit: "pack", shelf_life_days: 60, is_perishable: true },
    { name: "Fuji Apples", unit: "kg", shelf_life_days: 14, is_perishable: true },
    { name: "Bananas", unit: "kg", shelf_life_days: 7, is_perishable: true },
    { name: "Orange Juice", unit: "bottle", shelf_life_days: 14, is_perishable: true },
    { name: "Chicken Breast", unit: "kg", shelf_life_days: 5, is_perishable: true },
    { name: "Basmati Rice", unit: "kg", shelf_life_days: 365, is_perishable: false },
    { name: "Penne Pasta", unit: "pack", shelf_life_days: 365, is_perishable: false },
    { name: "Corn Flakes", unit: "box", shelf_life_days: 180, is_perishable: false }
];
async function seed() {
    await (0, connection_1.connectDB)();
    const client = await connection_1.default.connect();
    try {
        await client.query("BEGIN");
        // Find ALL stores
        const storeRes = await client.query("SELECT id FROM stores");
        if (storeRes.rows.length === 0) {
            console.log("No stores found!");
            process.exit(0);
        }
        let productsAdded = 0;
        let inventoryAdded = 0;
        for (const store of storeRes.rows) {
            const storeId = store.id;
            console.log(`Seeding products for Store ID: ${storeId}`);
            for (const p of NEW_PRODUCTS) {
                const productId = crypto_1.default.randomUUID();
                const sku = `SKU-${Math.floor(Math.random() * 1000000)}`;
                const barcode = `BAR-${Math.floor(Math.random() * 1000000)}`;
                // Insert Product
                await client.query(`INSERT INTO products (id, store_id, sku, barcode, name, unit, reorder_point, reorder_quantity, shelf_life_days, is_perishable, is_active)
                     VALUES ($1, $2, $3, $4, $5, $6, 10, 50, $7, $8, true)`, [productId, storeId, sku, barcode, p.name, p.unit, p.shelf_life_days, p.is_perishable]);
                productsAdded++;
                // Insert 2 Inventory Batches for this product
                for (let i = 1; i <= 2; i++) {
                    const batchId = crypto_1.default.randomUUID();
                    const batchNumber = `BATCH-${Math.floor(Math.random() * 10000)}`;
                    const purchaseDate = new Date();
                    purchaseDate.setDate(purchaseDate.getDate() - (i * 2));
                    const expiryDate = new Date();
                    expiryDate.setDate(expiryDate.getDate() + p.shelf_life_days);
                    const quantity = Math.floor(Math.random() * 50) + 20; // 20 to 69 items
                    await client.query(`INSERT INTO inventory_batches (id, store_id, product_id, batch_number, purchase_date, expiry_date, initial_quantity, remaining_quantity, reserved_quantity, buying_price, selling_price, status)
                         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0, 5.00, 10.00, 'ACTIVE')`, [batchId, storeId, productId, batchNumber, purchaseDate, expiryDate, quantity, quantity]);
                    inventoryAdded++;
                }
            }
        }
        await client.query("COMMIT");
        console.log(`Successfully seeded ${productsAdded} new products and ${inventoryAdded} inventory batches across all stores!`);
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
