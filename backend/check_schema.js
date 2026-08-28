const { Client } = require('pg');
const client = new Client({ connectionString: process.env.DATABASE_URL || "postgresql://postgres:Shelflife_2005@db.vahlsmkahjmcxtxgsjkb.supabase.co:5432/postgres" });

async function check() {
  await client.connect();
  try {
    const res = await client.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'sales'");
    console.log("sales columns:", res.rows);
    const res2 = await client.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'sale_items'");
    console.log("sale_items columns:", res2.rows);
  } catch (e) {
    console.error(e);
  } finally {
    await client.end();
  }
}
check();
