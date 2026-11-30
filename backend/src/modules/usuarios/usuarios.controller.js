const bcrypt = require('bcryptjs');
const { crudController } = require('../crud');

const ROLES = ['administrador', 'coordinador', 'consulta'];

function validate(d, isUpdate) {
  const e = [];
  const add = (field, message) => e.push({ field, message });
  if (!d.username) add('username', 'El usuario es obligatorio');
  else if (!/^[A-Za-z0-9_.-]{3,30}$/.test(d.username)) add('username', 'Usuario inválido: 3 a 30 caracteres (letras, números, . _ -)');
  if (!d.nombre_completo) add('nombre_completo', 'El nombre completo es obligatorio');
  if (!d.email) add('email', 'El correo es obligatorio');
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) add('email', 'Correo electrónico inválido');
  if (!ROLES.includes(d.rol)) add('rol', 'Rol inválido');
  if (!['Activo', 'Inactivo'].includes(d.estado)) add('estado', 'Estado inválido');
  const hasPass = d.password !== undefined && d.password !== '';
  if (!isUpdate && !hasPass) add('password', 'La contraseña es obligatoria');
  if (hasPass && String(d.password).length < 6) add('password', 'La contraseña debe tener al menos 6 caracteres');
  return e;
}

module.exports = crudController({
  table: 'usuarios',
  columns: 'id, username, nombre_completo, email, rol, estado, created_at',
  fields: ['username', 'nombre_completo', 'email', 'rol', 'estado', 'password_hash'],
  searchCols: ['username', 'nombre_completo', 'email'],
  filterCols: ['rol', 'estado'],
  orderBy: 'username',
  validate,
  prepare: async (d) => {
    delete d.password_hash; // nunca aceptar un hash enviado por el cliente
    if (d.password) d.password_hash = await bcrypt.hash(String(d.password), 10);
    return d;
  },
  guard: (req, action) => {
    if (Number(req.params.id) !== req.user.id) return null;
    if (action === 'delete') return 'No puede eliminar su propio usuario';
    if (req.body.rol !== 'administrador' || req.body.estado !== 'Activo') return 'No puede quitarse el rol de administrador ni desactivarse a sí mismo';
    return null;
  },
});
