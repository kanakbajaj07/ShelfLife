import pool, { connectDB } from "../database/connection";
import crypto from "crypto";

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
    await connectDB();
    const client = await pool.connect();
    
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
                const productId = crypto.randomUUID();
                const sku = `SKU-${Math.floor(Math.random() * 1000000)}`;
                const barcode = `BAR-${Math.floor(Math.random() * 1000000)}`;
                
                // Insert Product
                await client.query(
                    `INSERT INTO products (id, store_id, sku, barcode, name, unit, reorder_point, reorder_quantity, shelf_life_days, is_perishable, is_active)
                     VALUES ($1, $2, $3, $4, $5, $6, 10, 50, $7, $8, true)`,
                    [productId, storeId, sku, barcode, p.name, p.unit, p.shelf_life_days, p.is_perishable]
                );
                productsAdded++;
                
                // Insert 2 Inventory Batches for this product
                for (let i = 1; i <= 2; i++) {
                    const batchId = crypto.randomUUID();
                    const batchNumber = `BATCH-${Math.floor(Math.random() * 10000)}`;
                    const purchaseDate = new Date();
                    purchaseDate.setDate(purchaseDate.getDate() - (i * 2));
                    
                    const expiryDate = new Date();
                    expiryDate.setDate(expiryDate.getDate() + p.shelf_life_days);
                    
                    const quantity = Math.floor(Math.random() * 50) + 20; // 20 to 69 items
                    
                    await client.query(
                        `INSERT INTO inventory_batches (id, store_id, product_id, batch_number, purchase_date, expiry_date, initial_quantity, remaining_quantity, reserved_quantity, buying_price, selling_price, status)
                         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0, 5.00, 10.00, 'ACTIVE')`,
                        [batchId, storeId, productId, batchNumber, purchaseDate, expiryDate, quantity, quantity]
                    );
                    inventoryAdded++;
                }
            }
        }
        
        await client.query("COMMIT");
        console.log(`Successfully seeded ${productsAdded} new products and ${inventoryAdded} inventory batches across all stores!`);
        
    } catch (e) {
        await client.query("ROLLBACK");
        console.error("Error seeding:", e);
    } finally {
        client.release();
        process.exit(0);
    }
}

seed();
