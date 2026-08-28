const { Client } = require('pg');
const client = new Client({ connectionString: process.env.DATABASE_URL || "postgresql://postgres:Shelflife_2005@db.vahlsmkahjmcxtxgsjkb.supabase.co:5432/postgres" });
client.connect().then(() => client.query("ALTER TABLE sales ADD COLUMN IF NOT EXISTS notes TEXT")).then(() => { console.log('Added notes column'); client.end(); }).catch(e => { console.error(e); client.end(); });
