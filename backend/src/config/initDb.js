const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const { pool, cfg, dbName } = require('./db');

// Crea la base de datos si no existe y carga database/database.sql si está vacía.
async function initDb() {
  const admin = new Client({ ...cfg(), database: 'postgres' });
  try {
    await admin.connect();
  } catch (e) {
    throw new Error(`No se pudo conectar a PostgreSQL (${e.message}). Verifique que el servicio esté activo y las credenciales en backend/.env`);
  }
  const exists = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName()]);
  if (!exists.rowCount) {
    await admin.query(`CREATE DATABASE "${dbName().replace(/"/g, '')}"`);
    console.log(`Base de datos "${dbName()}" creada.`);
  }
  await admin.end();

  const t = await pool.query("SELECT to_regclass('public.usuarios') AS t");
  if (!t.rows[0].t) {
    const sql = fs.readFileSync(path.join(__dirname, '../../../database/database.sql'), 'utf8');
    await pool.query(sql);
    console.log('Esquema y datos iniciales cargados.');
  }
}

module.exports = { initDb };
