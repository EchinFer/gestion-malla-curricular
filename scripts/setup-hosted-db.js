const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { Client } = require('pg');
const bcrypt = require('bcryptjs');

async function setup() {
  const { DATABASE_URL, DEMO_ADMIN_PASSWORD } = process.env;
  if (!DATABASE_URL || !DEMO_ADMIN_PASSWORD || DEMO_ADMIN_PASSWORD.length < 12) {
    throw new Error('Defina DATABASE_URL y DEMO_ADMIN_PASSWORD (mínimo 12 caracteres).');
  }
  const client = new Client({ connectionString: DATABASE_URL });
  await client.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query("SELECT to_regclass('public.usuarios') AS usuarios");
    if (rows[0].usuarios) throw new Error('La base ya está inicializada. Use una base vacía.');
    const sql = readFileSync(join(__dirname, '../database/database.sql'), 'utf8');
    await client.query(sql);
    await client.query("DELETE FROM usuarios WHERE username IN ('coordinador', 'consulta')");
    await client.query("UPDATE usuarios SET password_hash = $1 WHERE username = 'admin'", [
      await bcrypt.hash(DEMO_ADMIN_PASSWORD, 10),
    ]);
    await client.query('COMMIT');
    console.log('Base inicializada. Usuario de la demo: admin.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    await client.end();
  }
}

setup().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
