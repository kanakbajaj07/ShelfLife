const { Client } = require('pg');
const client = new Client({ connectionString: "postgresql://postgres:Shelflife_2005@db.vahlsmkahjmcxtxgsjkb.supabase.co:5432/postgres" });
client.connect().then(() => client.query("SELECT column_name FROM information_schema.columns WHERE table_name='sale_items'")).then(res => { console.log(res.rows); client.end(); });
