const MAP = {
  '23505': [409, 'Ya existe un registro con ese valor único (código, usuario o correo).'],
  '23503': [409, 'Operación no permitida: el registro está relacionado con otros datos.'],
  '23514': [400, 'Algún valor no cumple las restricciones permitidas.'],
  '23502': [400, 'Falta un dato obligatorio.'],
  '22P02': [400, 'Formato de dato inválido.'],
};

module.exports = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error(err.message);
  const m = MAP[err.code];
  if (m) return res.status(m[0]).json({ message: m[1] });
  res.status(500).json({ message: 'Error interno del servidor' });
};
