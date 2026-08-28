const fs = require('fs');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

const schema = fs.readFileSync('./src/database/schema.sql', 'utf8');

pool.query(schema)
    .then(() => {
        console.log('Schema applied successfully');
        process.exit(0);
    })
    .catch(e => {
        console.error('Error applying schema:', e);
        process.exit(1);
    });
