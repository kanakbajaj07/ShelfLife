import pool, { connectDB } from "../database/connection";
import crypto from "crypto";

async function seed() {
    await connectDB();
    const client = await pool.connect();
    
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
                
                const saleId = crypto.randomUUID();
                const saleNumber = `SALE-MOCK-${Date.now()}-${i}-${Math.floor(Math.random() * 1000)}`;
                
                // Insert Sale
                await client.query(
                    `INSERT INTO sales (id, store_id, sale_number, sale_date, subtotal, discount_amount, tax_amount, total_amount, status)
                     VALUES ($1, $2, $3, $4, $5, 0, 0, $6, 'COMPLETED')`,
                    [saleId, storeId, saleNumber, date, totalAmount, totalAmount]
                );
                
                // Insert Sale Item
                const saleItemId = crypto.randomUUID();
                await client.query(
                    `INSERT INTO sale_items (id, sale_id, product_id, quantity, unit_price, discount_percent, total_price)
                     VALUES ($1, $2, $3, $4, $5, 0, $6)`,
                    [saleItemId, saleId, productId, quantity, unitPrice, totalAmount]
                );
                salesAdded++;
                totalSalesAdded++;
            }
        }
        
        await client.query("COMMIT");
        console.log(`Successfully seeded a total of ${totalSalesAdded} fake sales records across all products!`);
        
    } catch (e) {
        await client.query("ROLLBACK");
        console.error("Error seeding:", e);
    } finally {
        client.release();
        process.exit(0);
    }
}

seed();
