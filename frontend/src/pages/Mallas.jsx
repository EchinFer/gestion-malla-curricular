import { useEffect, useState } from 'react';
import { api } from '../api';
import { useToast } from '../context.jsx';

const blankPlan = () => ({
  carrera_id: '', nombre: '', anio_vigencia: new Date().getFullYear(),
  resolucion: '', estado: 'Vigente', materias: [], correlatividades: [],
});

const semesters = (total) => Array.from({ length: total }, (_, index) => index + 1);

function PlanForm({ initial, catalog, readOnly, onClose, onSaved }) {
  const [plan, setPlan] = useState(initial);
  const [subject, setSubject] = useState({ materia_id: '', semestre: 1 });
  const [relation, setRelation] = useState({ materia_id: '', prerrequisito_id: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const career = catalog.carreras.find((row) => row.id === Number(plan.carrera_id));
  const duration = career?.duracion_semestres ?? 0;
  const labels = new Map(catalog.materias.map((row) => [row.id, `${row.codigo} · ${row.nombre}`]));
  const enrolled = new Set(plan.materias.map((row) => row.materia_id));
  const available = catalog.materias.filter((row) => row.estado === 'Activa' && !enrolled.has(row.id));
  const activeSubject = plan.materias.find((row) => row.materia_id === Number(relation.materia_id));
  const eligible = plan.materias.filter((row) => activeSubject && row.semestre < activeSubject.semestre &&
    !plan.correlatividades.some((link) => link.materia_id === activeSubject.materia_id && link.prerrequisito_id === row.materia_id));

  function change(key, value) {
    setPlan((previous) => ({ ...previous, [key]: value }));
  }

  function addSubject() {
    change('materias', [...plan.materias, { materia_id: Number(subject.materia_id), semestre: Number(subject.semestre) }]);
    setSubject({ materia_id: '', semestre: 1 });
  }

  function removeSubject(id) {
    if (plan.correlatividades.some((row) => row.materia_id === id || row.prerrequisito_id === id) &&
      !window.confirm('¿Quitar esta materia y sus correlatividades de la malla?')) return;
    setPlan((previous) => ({
      ...previous,
      materias: previous.materias.filter((row) => row.materia_id !== id),
      correlatividades: previous.correlatividades.filter((row) => row.materia_id !== id && row.prerrequisito_id !== id),
    }));
    setRelation({ materia_id: '', prerrequisito_id: '' });
  }

  function addRelation() {
    change('correlatividades', [...plan.correlatividades, {
      materia_id: Number(relation.materia_id), prerrequisito_id: Number(relation.prerrequisito_id),
    }]);
    setRelation({ materia_id: '', prerrequisito_id: '' });
  }

  async function save(event) {
    event.preventDefault();
    if (readOnly || busy) return;
    setBusy(true);
    setError('');
    try {
      await api(initial.id ? `/mallas/${initial.id}` : '/mallas', { method: initial.id ? 'PUT' : 'POST', body: plan });
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
      return;
    }
    onSaved(initial.id ? 'Malla actualizada.' : 'Malla creada.');
  }

  const ordered = [...plan.materias].sort((a, b) => a.semestre - b.semestre ||
    (labels.get(a.materia_id) ?? '').localeCompare(labels.get(b.materia_id) ?? ''));

  return (
    <form className="plan-form" onSubmit={save}>
      <div className="page-head">
        <div>
          <h1>{readOnly ? 'Detalle de la malla' : initial.id ? 'Editar malla' : 'Nueva malla'}</h1>
          <p className="muted">Gestión de Mallas Curriculares</p>
        </div>
        <button type="button" className="btn" onClick={onClose} disabled={busy}>Volver al listado</button>
      </div>
      {error && <p className="alert" role="alert">{error}</p>}
      <fieldset className="plan-section" disabled={busy || readOnly}>
        <legend>Datos de la malla</legend>
        <div className="plan-fields">
          <label>Carrera
            <select required value={plan.carrera_id} onChange={(event) => {
              change('carrera_id', event.target.value);
              setSubject({ materia_id: '', semestre: 1 });
            }}>
              <option value="">Seleccione una carrera</option>
              {catalog.carreras.map((row) => <option value={row.id} key={row.id}>{row.codigo} · {row.nombre}</option>)}
            </select>
          </label>
          <label>Nombre<input required maxLength={120} value={plan.nombre} onChange={(event) => change('nombre', event.target.value)} /></label>
          <label>Año de vigencia<input required type="number" min={1990} max={2100} value={plan.anio_vigencia} onChange={(event) => change('anio_vigencia', event.target.value)} /></label>
          <label>Resolución (opcional)<input maxLength={60} value={plan.resolucion ?? ''} onChange={(event) => change('resolucion', event.target.value)} /></label>
          <label>Estado<select value={plan.estado} onChange={(event) => change('estado', event.target.value)}>
            <option>Vigente</option><option>Histórica</option>
          </select></label>
        </div>
      </fieldset>

      <fieldset className="plan-section" disabled={busy}>
        <legend>Materias por semestre</legend>
        {!readOnly && <div className="plan-fields plan-action">
          <label>Materia<select value={subject.materia_id} onChange={(event) => setSubject({ ...subject, materia_id: event.target.value })}>
            <option value="">Seleccione una materia</option>
            {available.map((row) => <option key={row.id} value={row.id}>{labels.get(row.id)}</option>)}
          </select></label>
          <label>Semestre<select disabled={!duration} value={subject.semestre} onChange={(event) => setSubject({ ...subject, semestre: event.target.value })}>
            {semesters(duration).map((semester) => <option key={semester}>{semester}</option>)}
          </select></label>
          <button type="button" className="btn" disabled={!duration || !available.some((row) => row.id === Number(subject.materia_id))} onClick={addSubject}>Agregar materia</button>
        </div>}
        {ordered.length ? <div className="table-wrap"><table>
          <thead><tr><th>Semestre</th><th>Materia</th>{!readOnly && <th className="actions">Acción</th>}</tr></thead>
          <tbody>{ordered.map((row) => <tr key={row.materia_id}>
            <td>{readOnly ? row.semestre : (
              <select aria-label={`Semestre de ${labels.get(row.materia_id)}`} value={row.semestre} onChange={(event) => {
                const semester = Number(event.target.value);
                change('materias', plan.materias.map((item) => item.materia_id === row.materia_id ? { ...item, semestre: semester } : item));
                setRelation({ materia_id: '', prerrequisito_id: '' });
              }}>
                {row.semestre > duration && <option value={row.semestre}>{row.semestre} (fuera de rango)</option>}
                {semesters(duration).map((semester) => <option key={semester}>{semester}</option>)}
              </select>
            )}</td>
            <td>{labels.get(row.materia_id)}</td>
            {!readOnly && <td className="actions"><button type="button" className="btn small danger" onClick={() => removeSubject(row.materia_id)}>Quitar</button></td>}
          </tr>)}</tbody>
        </table></div> : <p className="muted">Todavía no hay materias en esta malla.</p>}
      </fieldset>

      <fieldset className="plan-section" disabled={busy}>
        <legend>Correlatividades</legend>
        {!readOnly && <>
          <p className="muted">El prerrequisito debe pertenecer a la malla y estar en un semestre anterior.</p>
          <div className="plan-fields plan-action">
            <label>Materia<select value={relation.materia_id} onChange={(event) => setRelation({ materia_id: event.target.value, prerrequisito_id: '' })}>
              <option value="">Seleccione una materia</option>
              {ordered.map((row) => <option key={row.materia_id} value={row.materia_id}>{labels.get(row.materia_id)}</option>)}
            </select></label>
            <label>Prerrequisito<select value={relation.prerrequisito_id} onChange={(event) => setRelation({ ...relation, prerrequisito_id: event.target.value })}>
              <option value="">Seleccione un prerrequisito</option>
              {eligible.map((row) => <option key={row.materia_id} value={row.materia_id}>{labels.get(row.materia_id)}</option>)}
            </select></label>
            <button type="button" className="btn" disabled={!eligible.some((row) => row.materia_id === Number(relation.prerrequisito_id))} onClick={addRelation}>Agregar correlatividad</button>
          </div>
        </>}
        {plan.correlatividades.length ? <div className="table-wrap"><table>
          <thead><tr><th>Materia</th><th>Prerrequisito</th>{!readOnly && <th className="actions">Acción</th>}</tr></thead>
          <tbody>{plan.correlatividades.map((row, index) => (
            <tr key={`${row.materia_id}:${row.prerrequisito_id}`}>
              <td>{labels.get(row.materia_id)}</td><td>{labels.get(row.prerrequisito_id)}</td>
              {!readOnly && <td className="actions"><button type="button" className="btn small danger"
                onClick={() => change('correlatividades', plan.correlatividades.filter((_, i) => i !== index))}>Quitar</button></td>}
            </tr>
          ))}</tbody>
        </table></div> : <p className="muted">Todavía no hay correlatividades.</p>}
      </fieldset>
      {!readOnly && <div className="plan-footer">
        <button type="button" className="btn" onClick={onClose} disabled={busy}>Cancelar</button>
        <button className="btn primary" disabled={busy}>{busy ? 'Guardando…' : 'Guardar malla'}</button>
      </div>}
    </form>
  );
}

export default function Mallas() {
  const { notify } = useToast();
  const [rows, setRows] = useState([]);
  const [catalog, setCatalog] = useState({ carreras: [], materias: [] });
  const [editor, setEditor] = useState(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  const [deleting, setDeleting] = useState(null);

  async function load() {
    setBusy(true);
    setError('');
    try {
      const [plans, carreras, materias] = await Promise.all([api('/mallas'), api('/carreras'), api('/materias')]);
      setRows(plans);
      setCatalog({ carreras, materias });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function open(id, readOnly) {
    setError('');
    setBusy(true);
    try {
      setEditor({ plan: await api(`/mallas/${id}`), readOnly });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(event) {
    event.preventDefault();
    if (busy || !deleting) return;
    setBusy(true);
    setError('');
    try {
      await api(`/mallas/${deleting.id}`, { method: 'DELETE' });
      notify('success', 'Malla eliminada.');
      setDeleting(null);
      await load();
    } catch (failure) {
      notify('error', failure.message);
      setBusy(false);
    }
  }

  if (editor) return <PlanForm initial={editor.plan} catalog={catalog} readOnly={editor.readOnly}
    onClose={() => setEditor(null)} onSaved={(message) => {
      setEditor(null);
      notify('success', message);
      void load();
    }} />;

  const filtered = rows.filter((row) => !filter || row.carrera_id === Number(filter));
  return (
    <>
      <div className="page-head">
        <div><h1>Gestión de Mallas Curriculares</h1><p className="muted">Organice las materias y sus correlatividades por carrera.</p></div>
        <button type="button" className="btn primary" disabled={busy || Boolean(error)} onClick={() => setEditor({ plan: blankPlan() })}>+ Nueva malla</button>
      </div>
      {error && <p className="alert" role="alert">{error} <button type="button" className="btn small" onClick={load}>Reintentar</button></p>}
      <div className="toolbar">
        <select aria-label="Filtrar por carrera" value={filter} onChange={(event) => setFilter(event.target.value)}>
          <option value="">Todas las carreras</option>
          {catalog.carreras.map((row) => <option key={row.id} value={row.id}>{row.nombre}</option>)}
        </select>
      </div>
      <div className="table-wrap"><table>
        <thead><tr><th>Carrera</th><th>Malla</th><th>Año</th><th>Estado</th><th className="actions">Acciones</th></tr></thead>
        <tbody>{filtered.map((row) => <tr key={row.id}>
          <td>{row.carrera}</td><td>{row.nombre}</td><td>{row.anio_vigencia}</td>
          <td><span className={`badge ${row.estado === 'Vigente' ? 'ok' : 'off'}`}>{row.estado}</span></td>
          <td className="actions">
            <button type="button" className="btn small" disabled={busy} onClick={() => open(row.id, true)}>Ver</button>
            <button type="button" className="btn small" disabled={busy} onClick={() => open(row.id, false)}>Editar</button>
            <button type="button" className="btn small danger" disabled={busy} onClick={() => setDeleting(row)}>Eliminar</button>
          </td>
        </tr>)}
        {!filtered.length && <tr><td className="empty" colSpan={5}>{busy ? 'Cargando…' : 'No hay mallas para mostrar.'}</td></tr>}</tbody>
      </table></div>
      {deleting && <div className="overlay">
        <form className="modal small-modal" role="dialog" aria-modal="true" aria-labelledby="delete-plan-title" onSubmit={remove}>
          <div className="modal-head"><h2 id="delete-plan-title">Eliminar malla</h2></div>
          <div className="modal-body">¿Eliminar «{deleting.nombre}» junto con sus asignaciones y correlatividades?</div>
          <div className="modal-foot">
            <button type="button" className="btn" autoFocus disabled={busy} onClick={() => setDeleting(null)}>Cancelar</button>
            <button className="btn danger solid" disabled={busy}>Sí, eliminar</button>
          </div>
        </form>
      </div>}
    </>
  );
}
