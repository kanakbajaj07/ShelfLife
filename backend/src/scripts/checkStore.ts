import pool, { connectDB } from "../database/connection";

async function check() {
    await connectDB();
    const client = await pool.connect();
    
    try {
        const users = await client.query("SELECT id, email, store_id FROM users");
        console.log("Users:", users.rows);
        
        const stores = await client.query("SELECT id, name FROM stores");
        console.log("Stores:", stores.rows);
        
    } catch (e) {
        console.error(e);
    } finally {
        client.release();
        process.exit(0);
    }
}

check();
