const jwt = require('jsonwebtoken');

if (process.env.VERCEL && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
  throw new Error('Configure JWT_SECRET con al menos 32 caracteres en Vercel.');
}
const secret = () => process.env.JWT_SECRET || 'dev_secret';

function authenticate(req, res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'No autenticado' });
  try {
    req.user = jwt.verify(token, secret());
    next();
  } catch {
    res.status(401).json({ message: 'Sesión inválida o expirada' });
  }
}

const authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.rol)
    ? next()
    : res.status(403).json({ message: 'No tiene permisos para realizar esta operación' });

module.exports = { authenticate, authorize, secret };
