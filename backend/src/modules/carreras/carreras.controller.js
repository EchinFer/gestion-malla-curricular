const { crudController } = require('../crud');

function validate(d) {
  const e = [];
  const add = (field, message) => e.push({ field, message });
  if (!d.codigo) add('codigo', 'El código es obligatorio');
  else if (!/^[A-Za-z0-9_-]{2,20}$/.test(d.codigo)) add('codigo', 'Código inválido: 2 a 20 caracteres alfanuméricos');
  if (!d.nombre) add('nombre', 'El nombre es obligatorio');
  if (!d.facultad) add('facultad', 'La facultad o departamento es obligatorio');
  const n = Number(d.duracion_semestres);
  if (!Number.isInteger(n) || n < 1 || n > 20) add('duracion_semestres', 'La duración debe ser un entero entre 1 y 20');
  if (!d.titulo_otorga) add('titulo_otorga', 'El título que otorga es obligatorio');
  if (!['Activa', 'Inactiva'].includes(d.estado)) add('estado', 'Estado inválido');
  return e;
}

module.exports = crudController({
  table: 'carreras',
  columns: 'id, codigo, nombre, facultad, duracion_semestres, titulo_otorga, estado',
  fields: ['codigo', 'nombre', 'facultad', 'duracion_semestres', 'titulo_otorga', 'estado'],
  searchCols: ['codigo', 'nombre', 'facultad', 'titulo_otorga'],
  filterCols: ['estado'],
  orderBy: 'nombre',
  validate,
});
