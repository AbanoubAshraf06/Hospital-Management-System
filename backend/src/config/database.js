import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,

    ssl: process.env.DATABASE_URL?.includes("localhost")
        ? false
        : { rejectUnauthorized: false },

    max: 10,

    idleTimeoutMillis: 60000,

    connectionTimeoutMillis: 10000
});

export default pool;