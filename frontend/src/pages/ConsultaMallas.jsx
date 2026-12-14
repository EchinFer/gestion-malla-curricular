import { useEffect, useState } from 'react';
import { api } from '../api';

function PlanDetail({ plan, semester }) {
  const groups = new Map();
  for (const subject of plan.materias) {
    if (semester && subject.semestre !== Number(semester)) continue;
    if (!groups.has(subject.semestre)) groups.set(subject.semestre, []);
    groups.get(subject.semestre).push(subject);
  }
  return (
    <section aria-label="Detalle del plan">
      <div className="page-head">
        <div><h2>{plan.nombre}</h2><p className="muted">{plan.carrera_codigo} · {plan.carrera} · {plan.facultad}</p></div>
        <div><span className={`badge ${plan.estado === 'Vigente' ? 'ok' : 'off'}`}>{plan.estado}</span> · {plan.anio_vigencia}</div>
      </div>
      {plan.resolucion && <p>Resolución {plan.resolucion}</p>}
      {!groups.size && <p className="muted">Esta malla todavía no tiene materias asignadas.</p>}
      {[...groups].map(([number, subjects]) => (
        <div key={number} className="consulta-semestre">
          <h3>Semestre {number}</h3>
          <div className="table-wrap"><table>
            <thead><tr><th scope="col">Código</th><th scope="col">Materia</th><th scope="col">Tipo</th><th scope="col">Créditos</th><th scope="col">Horas</th><th scope="col">Prerrequisitos</th></tr></thead>
            <tbody>{subjects.map((subject) => (
              <tr key={subject.id}>
                <td>{subject.codigo}</td><td>{subject.nombre}</td><td>{subject.tipo}</td>
                <td>{subject.creditos}</td><td>{subject.carga_horaria}</td>
                <td>{subject.prerrequisitos.length
                  ? <ul>{subject.prerrequisitos.map((item) => <li key={item.codigo}>{item.codigo} · {item.nombre}</li>)}</ul>
                  : <span className="muted">Sin prerrequisitos</span>}</td>
              </tr>
            ))}</tbody>
          </table></div>
        </div>
      ))}
    </section>
  );
}

export default function ConsultaMallas() {
  const [plans, setPlans] = useState(null);
  const [career, setCareer] = useState('');
  const [selected, setSelected] = useState('');
  const [semester, setSemester] = useState('');
  const [detail, setDetail] = useState(null);
  const [listError, setListError] = useState('');
  const [detailError, setDetailError] = useState('');

  useEffect(() => {
    let current = true;
    api('/mallas/consulta').then((rows) => {
      if (!current) return;
      setPlans(rows);
      if (rows.length === 1) {
        setCareer(String(rows[0].carrera_id));
        setSelected(String(rows[0].id));
      }
    }).catch((error) => { if (current) setListError(error.message); });
    return () => { current = false; };
  }, []);

  useEffect(() => {
    if (!selected) return;
    let current = true;
    api(`/mallas/consulta/${selected}`).then((plan) => {
      if (current) setDetail(plan);
    }).catch((error) => { if (current) setDetailError(error.message); });
    return () => { current = false; };
  }, [selected]);

  function selectPlan(id) {
    setSelected(id);
    setDetail(null);
    setDetailError('');
    setSemester('');
  }

  const careers = new Map((plans ?? []).map((plan) => [String(plan.carrera_id), `${plan.carrera_codigo} · ${plan.carrera}`]));
  const versions = (plans ?? []).filter((plan) => String(plan.carrera_id) === career);
  const semesters = [...new Set(detail?.materias.map((subject) => subject.semestre) ?? [])];

  return (
    <>
      <div className="page-head"><div><h1>Consulta de Mallas</h1><p className="muted">Planes de estudio, materias y prerrequisitos por semestre.</p></div></div>
      {listError && <p className="alert" role="alert">{listError}</p>}
      {!plans && !listError && <p role="status">Cargando mallas…</p>}
      {plans?.length === 0 && <p className="muted">Todavía no hay mallas registradas.</p>}
      {plans?.length > 0 && <div className="consulta-filtros plan-fields">
        <label>Carrera<select value={career} onChange={(event) => {
          const id = event.target.value;
          setCareer(id);
          const preferred = plans.find((plan) => String(plan.carrera_id) === id);
          selectPlan(preferred ? String(preferred.id) : '');
        }}>
          <option value="">Seleccione una carrera</option>
          {[...careers].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select></label>
        <label>Plan de estudio<select disabled={!versions.length} value={selected} onChange={(event) => selectPlan(event.target.value)}>
          <option value="" disabled>Seleccione una malla</option>
          {versions.map((plan) => <option key={plan.id} value={plan.id}>{plan.anio_vigencia} · {plan.nombre} ({plan.estado})</option>)}
        </select></label>
        <label>Semestre<select disabled={!semesters.length} value={semester} onChange={(event) => setSemester(event.target.value)}>
          <option value="">Todos los semestres</option>
          {semesters.map((number) => <option key={number} value={number}>{number}</option>)}
        </select></label>
      </div>}
      {detailError && <p className="alert" role="alert">{detailError}</p>}
      {selected && !detail && !detailError && <p role="status">Cargando plan de estudio…</p>}
      {detail && <PlanDetail plan={detail} semester={semester} />}
    </>
  );
}
