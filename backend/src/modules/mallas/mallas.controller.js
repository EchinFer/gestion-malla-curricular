const { pool } = require('../../config/db');

const selection = `SELECT m.*, c.nombre AS carrera, c.codigo AS carrera_codigo,
  c.duracion_semestres FROM mallas_curriculares m JOIN carreras c ON c.id = m.carrera_id`;

function integer(value, min = 1, max = 2147483647) {
  if (typeof value !== 'number' && !(typeof value === 'string' && /^\d+$/.test(value))) return null;
  const number = Number(value);
  return Number.isInteger(number) && number >= min && number <= max ? number : null;
}

function parsePlan(body = {}) {
  const carrera_id = integer(body.carrera_id);
  const nombre = typeof body.nombre === 'string' ? body.nombre.trim() : '';
  const anio_vigencia = integer(body.anio_vigencia, 1990, 2100);
  const resolucion = typeof body.resolucion === 'string' ? body.resolucion.trim() : '';
  const estado = body.estado;
  if (!carrera_id || !nombre || nombre.length > 120 || !anio_vigencia || resolucion.length > 60 ||
      !['Vigente', 'Histórica'].includes(estado)) {
    return { error: 'Verifique la carrera, el nombre, el año de vigencia y el estado de la malla.' };
  }
  if (!Array.isArray(body.materias) || !Array.isArray(body.correlatividades)) {
    return { error: 'Envíe las materias y correlatividades de la malla.' };
  }

  const semesters = new Map();
  const materias = [];
  for (const row of body.materias) {
    const materia_id = integer(row?.materia_id);
    const semestre = integer(row?.semestre, 1, 20);
    if (!materia_id || !semestre) return { error: 'Cada materia necesita un semestre válido.' };
    if (semesters.has(materia_id)) return { error: 'Una materia solo puede aparecer una vez en la malla.' };
    semesters.set(materia_id, semestre);
    materias.push({ materia_id, semestre });
  }

  const pairs = new Set();
  const correlatividades = [];
  for (const row of body.correlatividades) {
    const materia_id = integer(row?.materia_id);
    const prerrequisito_id = integer(row?.prerrequisito_id);
    if (!semesters.has(materia_id) || !semesters.has(prerrequisito_id)) {
      return { error: 'Las dos materias de una correlatividad deben pertenecer a la malla.' };
    }
    if (semesters.get(prerrequisito_id) >= semesters.get(materia_id)) {
      return { error: 'El prerrequisito debe estar en un semestre anterior al de la materia.' };
    }
    const pair = `${materia_id}:${prerrequisito_id}`;
    if (pairs.has(pair)) return { error: 'Hay una correlatividad repetida.' };
    pairs.add(pair);
    correlatividades.push({ materia_id, prerrequisito_id });
  }

  return { carrera_id, nombre, anio_vigencia, resolucion, estado, materias, correlatividades };
}

async function list(req, res) {
  const result = await pool.query(`${selection} ORDER BY c.nombre, m.anio_vigencia DESC, m.id`);
  res.json(result.rows);
}

async function detail(req, res) {
  const id = integer(req.params.id);
  if (!id) return res.status(400).json({ message: 'Identificador inválido.' });
  const result = await pool.query(`SELECT plan.*,
    COALESCE((SELECT json_agg(d ORDER BY d.semestre, d.materia_id)
      FROM malla_detalle d WHERE d.malla_id = plan.id), '[]') AS materias,
    COALESCE((SELECT json_agg(r ORDER BY r.materia_id, r.prerrequisito_id)
      FROM correlatividades r WHERE r.malla_id = plan.id), '[]') AS correlatividades
    FROM (${selection} WHERE m.id = $1) plan`, [id]);
  if (!result.rowCount) return res.status(404).json({ message: 'Malla no encontrada.' });
  res.json(result.rows[0]);
}

async function save(req, res, id) {
  const plan = parsePlan(req.body);
  if (plan.error) return res.status(400).json({ message: plan.error });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const career = await client.query('SELECT duracion_semestres FROM carreras WHERE id = $1 FOR SHARE', [plan.carrera_id]);
    const duration = career.rows[0]?.duracion_semestres;
    if (!duration || plan.materias.some(({ semestre }) => semestre > duration)) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: duration
        ? `La carrera admite hasta ${duration} semestres.`
        : 'La carrera seleccionada no existe.' });
    }

    const fields = [plan.carrera_id, plan.nombre, plan.anio_vigencia, plan.resolucion || null, plan.estado];
    const result = id
      ? await client.query(`UPDATE mallas_curriculares SET carrera_id=$1, nombre=$2,
          anio_vigencia=$3, resolucion=$4, estado=$5 WHERE id=$6 RETURNING id`, [...fields, id])
      : await client.query(`INSERT INTO mallas_curriculares (carrera_id,nombre,anio_vigencia,resolucion,estado)
          VALUES ($1,$2,$3,$4,$5) RETURNING id`, fields);
    if (!result.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Malla no encontrada.' });
    }
    const planId = result.rows[0].id;
    if (id) {
      await client.query('DELETE FROM correlatividades WHERE malla_id=$1', [planId]);
      await client.query('DELETE FROM malla_detalle WHERE malla_id=$1', [planId]);
    }
    await client.query(`INSERT INTO malla_detalle (malla_id,materia_id,semestre)
      SELECT $1, materia_id, semestre FROM jsonb_to_recordset($2::jsonb) AS d(materia_id int, semestre int)`,
    [planId, JSON.stringify(plan.materias)]);
    await client.query(`INSERT INTO correlatividades (malla_id,materia_id,prerrequisito_id)
      SELECT $1, materia_id, prerrequisito_id FROM jsonb_to_recordset($2::jsonb) AS r(materia_id int, prerrequisito_id int)`,
    [planId, JSON.stringify(plan.correlatividades)]);
    await client.query('COMMIT');
    res.status(id ? 200 : 201).json({ id: planId });
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Ya existe una malla para esa carrera y año de vigencia.' });
    }
    if (error.code === '23503') {
      return res.status(400).json({ message: 'Una de las materias seleccionadas ya no existe.' });
    }
    throw error;
  } finally {
    client.release();
  }
}

const create = (req, res) => save(req, res, null);

async function update(req, res) {
  const id = integer(req.params.id);
  if (!id) return res.status(400).json({ message: 'Identificador inválido.' });
  return save(req, res, id);
}

async function remove(req, res) {
  const id = integer(req.params.id);
  if (!id) return res.status(400).json({ message: 'Identificador inválido.' });
  const result = await pool.query('DELETE FROM mallas_curriculares WHERE id=$1 RETURNING id', [id]);
  if (!result.rowCount) return res.status(404).json({ message: 'Malla no encontrada.' });
  res.json({ message: 'Malla eliminada.' });
}

module.exports = { list, detail, create, update, remove };
