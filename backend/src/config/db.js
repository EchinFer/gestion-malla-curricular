const { Pool } = require('pg');

const cfg = () => ({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});
const dbName = () => process.env.DB_NAME || 'malla_curricular';

const pool = new Pool({ ...cfg(), database: dbName() });

module.exports = { pool, cfg, dbName };
