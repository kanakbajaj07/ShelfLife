const { Client } = require('pg');
const client = new Client({ connectionString: process.env.DATABASE_URL || "postgresql://postgres:Shelflife_2005@db.vahlsmkahjmcxtxgsjkb.supabase.co:5432/postgres" });

async function fixDB() {
  await client.connect();
  try {
    await client.query("ALTER TABLE sales ALTER COLUMN subtotal DROP NOT NULL");
    console.log("Dropped NOT NULL on sales.subtotal");
    
    // Check if total_price exists, if not rename line_total
    const res = await client.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'sale_items' AND column_name = 'total_price'");
    if (res.rows.length === 0) {
      await client.query("ALTER TABLE sale_items RENAME COLUMN line_total TO total_price");
      console.log("Renamed line_total to total_price");
    }

    const tables = ['sales', 'inventory_batches', 'sale_items', 'purchase_orders', 'purchase_order_items'];
    for (const table of tables) {
      const res2 = await client.query(`SELECT column_name FROM information_schema.columns WHERE table_name = '${table}' AND column_name = 'updated_at'`);
      if (res2.rows.length === 0) {
        await client.query(`ALTER TABLE ${table} ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`);
        console.log(`Added updated_at to ${table}`);
      }
    }
  } catch (e) {
    console.error(e);
  } finally {
    await client.end();
  }
}
fixDB();
