const { crudController } = require('../crud');

function validate(d) {
  const e = [];
  const add = (field, message) => e.push({ field, message });
  if (!d.codigo) add('codigo', 'El código es obligatorio');
  else if (!/^[A-Za-z0-9_-]{2,20}$/.test(d.codigo)) add('codigo', 'Código inválido: 2 a 20 caracteres alfanuméricos');
  if (!d.nombre) add('nombre', 'El nombre es obligatorio');
  const h = Number(d.carga_horaria);
  if (!Number.isInteger(h) || h < 1 || h > 500) add('carga_horaria', 'La carga horaria debe ser un entero entre 1 y 500');
  const c = Number(d.creditos);
  if (!Number.isInteger(c) || c < 1 || c > 30) add('creditos', 'Los créditos deben ser un entero entre 1 y 30');
  if (!['Obligatoria', 'Optativa'].includes(d.tipo)) add('tipo', 'Tipo inválido');
  if (!['Activa', 'Inactiva'].includes(d.estado)) add('estado', 'Estado inválido');
  return e;
}

module.exports = crudController({
  table: 'materias',
  columns: 'id, codigo, nombre, carga_horaria, creditos, tipo, estado',
  fields: ['codigo', 'nombre', 'carga_horaria', 'creditos', 'tipo', 'estado'],
  searchCols: ['codigo', 'nombre'],
  filterCols: ['tipo', 'estado'],
  orderBy: 'codigo',
  validate,
});
