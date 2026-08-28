import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function connectDB() {
  try {
    const client = await pool.connect();

    const result = await client.query("SELECT NOW()");

    console.log("✅ Database Connected");
    console.log("Database Time:", result.rows[0].now);

    client.release();
  } catch (error) {
    console.error("❌ Database Connection Failed");
    console.error(error);
    process.exit(1);
  }
}

export default pool;
