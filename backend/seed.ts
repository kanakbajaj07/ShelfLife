import pool from './src/database/connection';
async function run() {
    try {
        const storeId = 'b4c402ce-cc80-4f3d-9e27-37091c459ba7';
        console.log('Store ID:', storeId);
        await pool.query('INSERT INTO suppliers (store_id, name, contact_name, phone, email, address) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT DO NOTHING', [storeId, 'Acme Corp', 'John Doe', '1234567890', 'john@acme.com', '123 Acme St']);
        await pool.query('INSERT INTO products (store_id, name, sku, barcode, unit, shelf_life_days, is_perishable) VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT DO NOTHING', [storeId, 'Test Product', 'SKU-001', '123456789', 'kg', 30, false]);
        console.log('Seed successful');
    } catch (e) {
        console.error(e)
    } finally {
        pool.end();
    }
}
run();
