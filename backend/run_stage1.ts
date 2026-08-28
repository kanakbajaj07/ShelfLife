import fs from 'fs';
import path from 'path';
import pool from './src/config/db';

async function runStage1() {
    try {
        const sqlPath = path.join(__dirname, 'src', 'database', 'stage1_notifications.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');
        console.log('Running Stage 1 migration...');
        await pool.query(sql);
        console.log('Stage 1 migration completed successfully.');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await pool.end();
    }
}

runStage1();
