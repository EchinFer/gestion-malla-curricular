const { Pool } = require('pg');

const cfg = () => ({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});
const dbName = () => process.env.DB_NAME || 'malla_curricular';

if (process.env.VERCEL && !process.env.DATABASE_URL) {
  throw new Error('Configure DATABASE_URL en Vercel.');
}
const pool = new Pool(process.env.DATABASE_URL
  ? { connectionString: process.env.DATABASE_URL, max: 3, connectionTimeoutMillis: 5000 }
  : { ...cfg(), database: dbName() });

module.exports = { pool, cfg, dbName };
