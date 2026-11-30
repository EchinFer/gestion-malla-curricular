const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../../config/db');
const { secret } = require('../../middlewares/auth');
const { wrap } = require('../crud');

const login = wrap(async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ message: 'Ingrese usuario y contraseña' });
  const r = await pool.query('SELECT * FROM usuarios WHERE username = $1', [String(username).trim()]);
  const u = r.rows[0];
  if (!u || !(await bcrypt.compare(String(password), u.password_hash)))
    return res.status(401).json({ message: 'Usuario o contraseña incorrectos' });
  if (u.estado !== 'Activo') return res.status(403).json({ message: 'El usuario está inactivo. Contacte al administrador' });
  const user = { id: u.id, username: u.username, nombre_completo: u.nombre_completo, rol: u.rol };
  res.json({ token: jwt.sign(user, secret(), { expiresIn: '8h' }), user });
});

const me = (req, res) => res.json(req.user);

module.exports = { login, me };
