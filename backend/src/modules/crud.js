const express = require('express');
const { pool } = require('../config/db');
const { authenticate, authorize } = require('../middlewares/auth');

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const idOf = (req) => (/^\d+$/.test(req.params.id) ? Number(req.params.id) : null);

function normalize(body) {
  const d = {};
  for (const [k, v] of Object.entries(body || {})) d[k] = typeof v === 'string' && k !== 'password' ? v.trim() : v;
  return d;
}

/**
 * Fábrica de controladores CRUD.
 * opts: table, columns, fields, searchCols, filterCols, orderBy,
 *       validate(data,isUpdate)->[{field,message}], prepare(data)->data,
 *       guard(req,action)->mensaje|null
 */
function crudController(opts) {
  const { table, columns, fields, searchCols = [], filterCols = [], orderBy = 'id', validate, prepare, guard } = opts;

  const list = wrap(async (req, res) => {
    const where = [], vals = [];
    if (req.query.q && searchCols.length) {
      vals.push(`%${req.query.q}%`);
      where.push('(' + searchCols.map((c) => `${c}::text ILIKE $${vals.length}`).join(' OR ') + ')');
    }
    for (const c of filterCols) {
      if (req.query[c]) { vals.push(req.query[c]); where.push(`${c} = $${vals.length}`); }
    }
    const sql = `SELECT ${columns} FROM ${table} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY ${orderBy}`;
    res.json((await pool.query(sql, vals)).rows);
  });

  const getOne = wrap(async (req, res) => {
    const id = idOf(req);
    if (!id) return res.status(400).json({ message: 'Identificador inválido' });
    const r = await pool.query(`SELECT ${columns} FROM ${table} WHERE id = $1`, [id]);
    if (!r.rowCount) return res.status(404).json({ message: 'Registro no encontrado' });
    res.json(r.rows[0]);
  });

  const create = wrap(async (req, res) => {
    let data = normalize(req.body);
    const errors = validate(data, false);
    if (errors.length) return res.status(400).json({ message: errors[0].message, errors });
    if (prepare) data = await prepare(data);
    const cols = fields.filter((f) => data[f] !== undefined);
    const sql = `INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map((_, i) => '$' + (i + 1)).join(',')}) RETURNING ${columns}`;
    res.status(201).json((await pool.query(sql, cols.map((c) => data[c]))).rows[0]);
  });

  const update = wrap(async (req, res) => {
    const id = idOf(req);
    if (!id) return res.status(400).json({ message: 'Identificador inválido' });
    if (guard) { const m = guard(req, 'update'); if (m) return res.status(400).json({ message: m }); }
    let data = normalize(req.body);
    const errors = validate(data, true);
    if (errors.length) return res.status(400).json({ message: errors[0].message, errors });
    if (prepare) data = await prepare(data);
    const cols = fields.filter((f) => data[f] !== undefined);
    if (!cols.length) return res.status(400).json({ message: 'No hay datos para actualizar' });
    const sql = `UPDATE ${table} SET ${cols.map((c, i) => `${c} = $${i + 1}`).join(', ')} WHERE id = $${cols.length + 1} RETURNING ${columns}`;
    const r = await pool.query(sql, [...cols.map((c) => data[c]), id]);
    if (!r.rowCount) return res.status(404).json({ message: 'Registro no encontrado' });
    res.json(r.rows[0]);
  });

  const remove = wrap(async (req, res) => {
    const id = idOf(req);
    if (!id) return res.status(400).json({ message: 'Identificador inválido' });
    if (guard) { const m = guard(req, 'delete'); if (m) return res.status(400).json({ message: m }); }
    const r = await pool.query(`DELETE FROM ${table} WHERE id = $1 RETURNING id`, [id]);
    if (!r.rowCount) return res.status(404).json({ message: 'Registro no encontrado' });
    res.json({ message: 'Registro eliminado' });
  });

  return { list, getOne, create, update, remove };
}

/** read: roles que pueden consultar (omitido = cualquier usuario autenticado); write: roles que pueden modificar */
function crudRouter(c, { read, write }) {
  const r = express.Router();
  r.use(authenticate);
  const rd = read ? [authorize(...read)] : [];
  r.get('/', ...rd, c.list);
  r.get('/:id', ...rd, c.getOne);
  r.post('/', authorize(...write), c.create);
  r.put('/:id', authorize(...write), c.update);
  r.delete('/:id', authorize(...write), c.remove);
  return r;
}

module.exports = { crudController, crudRouter, wrap };
