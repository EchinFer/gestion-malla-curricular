const { pool } = require('../../config/db');

async function list(req, res) {
  const { rows } = await pool.query(`
    SELECT m.id, m.carrera_id, c.codigo AS carrera_codigo, c.nombre AS carrera,
           m.nombre, m.anio_vigencia, m.estado
      FROM mallas_curriculares m
      JOIN carreras c ON c.id = m.carrera_id
     ORDER BY c.nombre, c.id, (m.estado = 'Vigente') DESC, m.anio_vigencia DESC, m.id`);
  res.json(rows);
}

async function detail(req, res) {
  const id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || !Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(400).json({ message: 'Identificador inválido.' });
  }

  const { rows } = await pool.query(`
    SELECT m.id, m.nombre, m.anio_vigencia, m.resolucion, m.estado,
           c.codigo AS carrera_codigo, c.nombre AS carrera, c.facultad,
           COALESCE((
             SELECT jsonb_agg(jsonb_build_object(
                      'id', a.id, 'codigo', a.codigo, 'nombre', a.nombre,
                      'semestre', d.semestre, 'creditos', a.creditos,
                      'carga_horaria', a.carga_horaria, 'tipo', a.tipo,
                      'prerrequisitos', COALESCE((
                        SELECT jsonb_agg(jsonb_build_object('codigo', p.codigo, 'nombre', p.nombre) ORDER BY p.codigo)
                          FROM correlatividades r
                          JOIN materias p ON p.id = r.prerrequisito_id
                         WHERE r.malla_id = m.id AND r.materia_id = a.id
                      ), '[]'::jsonb)
                    ) ORDER BY d.semestre, a.codigo)
               FROM malla_detalle d
               JOIN materias a ON a.id = d.materia_id
              WHERE d.malla_id = m.id
           ), '[]'::jsonb) AS materias
      FROM mallas_curriculares m
      JOIN carreras c ON c.id = m.carrera_id
     WHERE m.id = $1`, [id]);
  if (!rows.length) return res.status(404).json({ message: 'Malla no encontrada.' });
  return res.json(rows[0]);
}

module.exports = { list, detail };
