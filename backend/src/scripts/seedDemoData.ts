import pool, { connectDB } from "../database/connection";
import crypto from "crypto";

const GROCERY_PRODUCTS = [
    { name: "Whole Wheat Bread", sku: "DEMO-BREAD-01", unit: "loaf", price: 40, cost: 25, minStock: 10, category: "Bakery", perishable: true },
    { name: "Farm Fresh Milk", sku: "DEMO-MILK-01", unit: "litre", price: 60, cost: 45, minStock: 20, category: "Dairy", perishable: true },
    { name: "Free Range Eggs", sku: "DEMO-EGGS-01", unit: "dozen", price: 80, cost: 60, minStock: 15, category: "Dairy", perishable: true },
    { name: "Amul Butter", sku: "DEMO-BUTTER-01", unit: "pack", price: 55, cost: 40, minStock: 10, category: "Dairy", perishable: true },
    { name: "Cheddar Cheese", sku: "DEMO-CHEESE-01", unit: "pack", price: 120, cost: 90, minStock: 5, category: "Dairy", perishable: true },
    { name: "Greek Yogurt", sku: "DEMO-YOGURT-01", unit: "cup", price: 35, cost: 20, minStock: 15, category: "Dairy", perishable: true },
    { name: "Basmati Rice", sku: "DEMO-RICE-01", unit: "kg", price: 150, cost: 110, minStock: 50, category: "Pantry", perishable: false },
    { name: "Wheat Flour", sku: "DEMO-FLOUR-01", unit: "kg", price: 45, cost: 30, minStock: 40, category: "Pantry", perishable: false },
    { name: "White Sugar", sku: "DEMO-SUGAR-01", unit: "kg", price: 50, cost: 35, minStock: 30, category: "Pantry", perishable: false },
    { name: "Sunflower Oil", sku: "DEMO-OIL-01", unit: "litre", price: 180, cost: 140, minStock: 20, category: "Pantry", perishable: false },
    { name: "Marie Biscuits", sku: "DEMO-BISCUIT-01", unit: "pack", price: 30, cost: 20, minStock: 30, category: "Snacks", perishable: false },
    { name: "Assam Tea", sku: "DEMO-TEA-01", unit: "pack", price: 250, cost: 180, minStock: 10, category: "Beverages", perishable: false },
    { name: "Instant Coffee", sku: "DEMO-COFFEE-01", unit: "jar", price: 300, cost: 220, minStock: 10, category: "Beverages", perishable: false },
    { name: "Penne Pasta", sku: "DEMO-PASTA-01", unit: "pack", price: 85, cost: 60, minStock: 20, category: "Pantry", perishable: false },
    { name: "Tomato Ketchup", sku: "DEMO-KETCHUP-01", unit: "bottle", price: 110, cost: 75, minStock: 15, category: "Pantry", perishable: false },
    { name: "Potatoes", sku: "DEMO-POTATO-01", unit: "kg", price: 30, cost: 15, minStock: 50, category: "Vegetables", perishable: true },
    { name: "Red Onions", sku: "DEMO-ONION-01", unit: "kg", price: 40, cost: 20, minStock: 50, category: "Vegetables", perishable: true },
    { name: "Tomatoes", sku: "DEMO-TOMATO-01", unit: "kg", price: 50, cost: 30, minStock: 30, category: "Vegetables", perishable: true },
    { name: "Fuji Apples", sku: "DEMO-APPLE-01", unit: "kg", price: 200, cost: 150, minStock: 20, category: "Fruits", perishable: true },
    { name: "Cavendish Bananas", sku: "DEMO-BANANA-01", unit: "dozen", price: 60, cost: 40, minStock: 20, category: "Fruits", perishable: true },
    { name: "Valencia Oranges", sku: "DEMO-ORANGE-01", unit: "kg", price: 120, cost: 80, minStock: 15, category: "Fruits", perishable: true },
    { name: "Mineral Water", sku: "DEMO-WATER-01", unit: "bottle", price: 20, cost: 10, minStock: 100, category: "Beverages", perishable: false },
    { name: "Cola Soda", sku: "DEMO-COLA-01", unit: "bottle", price: 40, cost: 25, minStock: 50, category: "Beverages", perishable: false },
    { name: "Corn Flakes", sku: "DEMO-CEREAL-01", unit: "box", price: 150, cost: 100, minStock: 15, category: "Pantry", perishable: false },
    { name: "Instant Noodles", sku: "DEMO-NOODLE-01", unit: "pack", price: 15, cost: 10, minStock: 100, category: "Snacks", perishable: false },
];

function randomInt(min: number, max: number) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(startDaysAgo: number, endDaysAgo: number) {
    const d = new Date();
    const daysAgo = randomInt(endDaysAgo, startDaysAgo);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(randomInt(8, 20));
    d.setMinutes(randomInt(0, 59));
    return d;
}

async function seed() {
    await connectDB();
    const client = await pool.connect();
    
    try {
        await client.query("BEGIN");
        
        const targetStoreId = process.argv[2] || "b4c402ce-cc80-4f3d-9e27-37091c459ba7";
        const storeRes = await client.query("SELECT id FROM stores WHERE id = $1", [targetStoreId]);
        if (storeRes.rows.length === 0) {
            console.error(`Store ${targetStoreId} not found! Cannot seed.`);
            process.exit(1);
        }
        const storeId = storeRes.rows[0].id;
        console.log(`Using Store ID: ${storeId}`);

        console.log("Cleaning up previous DEMO data...");
        await client.query(`DELETE FROM sale_items WHERE sale_id IN (SELECT id FROM sales WHERE sale_number LIKE 'DEMO-SALE-%')`);
        await client.query(`DELETE FROM sales WHERE sale_number LIKE 'DEMO-SALE-%'`);
        await client.query(`DELETE FROM purchase_order_items WHERE purchase_order_id IN (SELECT id FROM purchase_orders WHERE order_number LIKE 'DEMO-PO-%')`);
        await client.query(`DELETE FROM purchase_orders WHERE order_number LIKE 'DEMO-PO-%'`);
        await client.query(`DELETE FROM stock_movements WHERE batch_id IN (SELECT id FROM inventory_batches WHERE batch_number LIKE 'DEMO-BATCH-%')`);
        await client.query(`DELETE FROM waste_records WHERE batch_id IN (SELECT id FROM inventory_batches WHERE product_id IN (SELECT id FROM products WHERE sku LIKE 'DEMO-%'))`);
        await client.query(`DELETE FROM inventory_batches WHERE product_id IN (SELECT id FROM products WHERE sku LIKE 'DEMO-%')`);
        await client.query(`DELETE FROM products WHERE sku LIKE 'DEMO-%'`);
        
        console.log("Cleanup complete. Starting insertion...");

        const categories = [...new Set(GROCERY_PRODUCTS.map(p => p.category))];
        const categoryMap: Record<string, string> = {};
        for (const catName of categories) {
            let catRes = await client.query(`SELECT id FROM categories WHERE name = $1 AND store_id = $2`, [catName, storeId]);
            let catId;
            if (catRes.rows.length === 0) {
                catId = crypto.randomUUID();
                await client.query(`INSERT INTO categories (id, store_id, name) VALUES ($1, $2, $3)`, [catId, storeId, catName]);
            } else {
                catId = catRes.rows[0].id;
            }
            categoryMap[catName] = catId;
        }

        // Supplier
        let supplierId;
        const suppRes = await client.query(`SELECT id FROM suppliers WHERE store_id = $1 LIMIT 1`, [storeId]);
        if (suppRes.rows.length === 0) {
            supplierId = crypto.randomUUID();
            await client.query(`INSERT INTO suppliers (id, store_id, name, contact_person, email, phone) VALUES ($1, $2, 'Demo Supplier Inc.', 'John Doe', 'supplier@demo.com', '1234567890')`, [supplierId, storeId]);
        } else {
            supplierId = suppRes.rows[0].id;
        }

        const insertedProducts: any[] = [];
        let totalBatches = 0;
        
        console.log("Inserting Products and Inventory...");
        for (const p of GROCERY_PRODUCTS) {
            const productId = crypto.randomUUID();
            const categoryId = categoryMap[p.category];
            const shelfLife = p.perishable ? randomInt(5, 30) : randomInt(90, 365);
            
            await client.query(`
                INSERT INTO products (id, store_id, category_id, sku, barcode, name, unit, reorder_point, reorder_quantity, shelf_life_days, is_perishable, is_active)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, true)
            `, [productId, storeId, categoryId, p.sku, `DEMO-BAR-${randomInt(1000, 9999)}`, p.name, p.unit, p.minStock, p.minStock * 2, shelfLife, p.perishable]);
            
            insertedProducts.push({ ...p, id: productId, batches: [] });
            
            let numBatches = randomInt(1, 3);
            let isOutOfStock = p.name === "Whole Wheat Bread";
            let isLowStock = p.name === "Amul Butter" || p.name === "Cheddar Cheese";
            
            if (isOutOfStock) {
                const batchId = crypto.randomUUID();
                await client.query(`
                    INSERT INTO inventory_batches (id, store_id, product_id, batch_number, purchase_date, expiry_date, initial_quantity, remaining_quantity, reserved_quantity, buying_price, selling_price, status)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0, $9, $10, 'DEPLETED')
                `, [batchId, storeId, productId, `DEMO-BATCH-OUT-${randomInt(100, 999)}`, randomDate(30, 20), randomDate(-5, -1), 20, 0, p.cost, p.price]);
                insertedProducts[insertedProducts.length-1].batches.push({ id: batchId, remaining: 0 });
                totalBatches++;
                continue;
            }
            
            for (let i = 0; i < numBatches; i++) {
                const batchId = crypto.randomUUID();
                let initialQty = randomInt(20, 100);
                let remainingQty = isLowStock ? randomInt(2, p.minStock - 1) : randomInt(p.minStock + 10, initialQty);
                if (initialQty < remainingQty) initialQty = remainingQty + randomInt(5, 20);
                
                const pDate = randomDate(60, 5);
                const eDate = new Date(pDate);
                eDate.setDate(eDate.getDate() + shelfLife);
                
                await client.query(`
                    INSERT INTO inventory_batches (id, store_id, product_id, batch_number, purchase_date, expiry_date, initial_quantity, remaining_quantity, reserved_quantity, buying_price, selling_price, status)
                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0, $9, $10, 'ACTIVE')
                `, [batchId, storeId, productId, `DEMO-BATCH-${p.sku}-${i}`, pDate, eDate, initialQty, remainingQty, p.cost, p.price]);
                
                insertedProducts[insertedProducts.length-1].batches.push({ id: batchId, remaining: remainingQty, initial: initialQty });
                totalBatches++;
            }
        }
        
        console.log(`Inserted ${insertedProducts.length} Products and ${totalBatches} Inventory Batches.`);

        console.log("Inserting Purchases...");
        let totalPurchases = 0;
        for (let i = 0; i < 15; i++) {
            const poId = crypto.randomUUID();
            const orderDate = randomDate(90, 5);
            
            const poProducts = [];
            let totalAmount = 0;
            const itemsCount = randomInt(2, 5);
            for (let j = 0; j < itemsCount; j++) {
                const p = insertedProducts[randomInt(0, insertedProducts.length - 1)];
                const qty = randomInt(10, 50);
                totalAmount += qty * p.cost;
                poProducts.push({ p, qty });
            }
            
            await client.query(`
                INSERT INTO purchase_orders (id, store_id, supplier_id, order_number, order_date, status, total_amount)
                VALUES ($1, $2, $3, $4, $5, 'RECEIVED', $6)
            `, [poId, storeId, supplierId, `DEMO-PO-${Date.now()}-${i}`, orderDate, totalAmount]);
            
            for (const item of poProducts) {
                await client.query(`
                    INSERT INTO purchase_order_items (id, purchase_order_id, product_id, quantity, unit_price, total_price)
                    VALUES ($1, $2, $3, $4, $5, $6)
                `, [crypto.randomUUID(), poId, item.p.id, item.qty, item.p.cost, item.qty * item.p.cost]);
            }
            totalPurchases++;
        }
        console.log(`Inserted ${totalPurchases} Purchases.`);

        console.log("Inserting Sales...");
        let totalSales = 0;
        let totalSaleItems = 0;
        const paymentMethods = ["CASH", "UPI", "CARD"];
        
        for (let i = 0; i < 75; i++) {
            const saleId = crypto.randomUUID();
            const saleDate = randomDate(60, 1);
            
            let totalAmount = 0;
            const itemsCount = randomInt(1, 4);
            const saleItems = [];
            
            for (let j = 0; j < itemsCount; j++) {
                const p = insertedProducts[randomInt(0, insertedProducts.length - 1)];
                const qty = randomInt(1, 5);
                
                const lineTotal = qty * p.price;
                totalAmount += lineTotal;
                
                const batchId = p.batches.length > 0 ? p.batches[0].id : null;
                
                if (batchId) {
                    saleItems.push({
                        id: crypto.randomUUID(),
                        sale_id: saleId,
                        product_id: p.id,
                        inventory_batch_id: batchId,
                        quantity: qty,
                        unit_price: p.price,
                        total_price: lineTotal
                    });
                }
            }
            
            if (saleItems.length === 0) continue;
            
            await client.query(`
                INSERT INTO sales (id, store_id, sale_number, sale_date, total_amount, subtotal, discount_amount, tax_amount, payment_method, status)
                VALUES ($1, $2, $3, $4, $5, $5, 0, 0, $6, 'COMPLETED')
            `, [saleId, storeId, `DEMO-SALE-${Date.now()}-${i}`, saleDate, totalAmount, paymentMethods[randomInt(0, 2)]]);
            
            for (const item of saleItems) {
                await client.query(`
                    INSERT INTO sale_items (id, sale_id, product_id, inventory_batch_id, quantity, unit_price, discount_percent, total_price)
                    VALUES ($1, $2, $3, $4, $5, $6, 0, $7)
                `, [item.id, item.sale_id, item.product_id, item.inventory_batch_id, item.quantity, item.unit_price, item.total_price]);
                totalSaleItems++;
            }
            
            totalSales++;
        }
        console.log(`Inserted ${totalSales} Sales and ${totalSaleItems} Sale Items.`);

        console.log("Inserting Waste Records...");
        let totalWaste = 0;
        for (let i = 0; i < 8; i++) {
            const p = insertedProducts[randomInt(0, insertedProducts.length - 1)];
            if (!p.perishable || p.batches.length === 0) continue;
            
            const batch = p.batches[0];
            const qty = randomInt(1, 3);
            const costLoss = qty * p.cost;
            const reasons = ["Expired", "Damaged", "Spoiled"];
            
            await client.query(`
                INSERT INTO waste_records (id, store_id, batch_id, quantity, cost_loss, reason, disposed_at)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
            `, [crypto.randomUUID(), storeId, batch.id, qty, costLoss, reasons[randomInt(0, 2)], randomDate(30, 1)]);
            totalWaste++;
        }
        console.log(`Inserted ${totalWaste} Waste Records.`);

        await client.query("COMMIT");
        console.log("=====================================");
        console.log("✅ REALISTIC DEMO DATA SEED COMPLETE!");
        console.log("=====================================");
        
    } catch (e) {
        await client.query("ROLLBACK");
        console.error("❌ Error seeding:", e);
    } finally {
        client.release();
        process.exit(0);
    }
}

seed();
