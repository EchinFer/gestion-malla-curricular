import { useState, useEffect, useCallback } from 'react';
import { api } from '../api.js';
import { useToast } from '../context.jsx';

const opt = (o) => (typeof o === 'string' ? { value: o, label: o } : o);

/** Pantalla ABM genérica: listado + filtros + alta/edición en modal + confirmación de borrado. */
export default function CrudPage({ title, subtitle, singular, endpoint, columns, fields, filters = [], canWrite, nameKey, defaults }) {
  const { notify } = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [fv, setFv] = useState({});
  const [form, setForm] = useState(null);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (q) p.set('q', q);
      Object.entries(fv).forEach(([k, v]) => v && p.set(k, v));
      setRows(await api(`${endpoint}?${p}`));
    } catch (e) {
      notify('error', e.message);
    } finally {
      setLoading(false);
    }
  }, [q, fv, endpoint]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const openNew = () => { setEditId(null); setErrors({}); setForm({ ...defaults }); };
  const openEdit = (r) => { setEditId(r.id); setErrors({}); setForm({ ...r, password: '' }); };

  const validate = () => {
    const er = {};
    for (const f of fields) {
      const v = form[f.name];
      const empty = v === undefined || v === null || String(v).trim() === '';
      const required = f.required && !(editId && f.optionalOnEdit);
      if (required && empty) { er[f.name] = 'Este campo es obligatorio'; continue; }
      if (empty) continue;
      if (f.type === 'number') {
        const n = Number(v);
        if (!Number.isInteger(n)) er[f.name] = 'Debe ser un número entero';
        else if ((f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max)) er[f.name] = `Debe estar entre ${f.min} y ${f.max}`;
      }
      if (f.pattern && !f.pattern.test(String(v))) er[f.name] = f.patternMsg;
      if (f.minLength && String(v).length < f.minLength) er[f.name] = `Debe tener al menos ${f.minLength} caracteres`;
    }
    return er;
  };

  const save = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) { notify('error', 'Revise los campos marcados en rojo'); return; }
    setSaving(true);
    try {
      const body = {};
      fields.forEach((f) => {
        let v = form[f.name];
        if (f.type === 'number' && v !== '') v = Number(v);
        if (!(f.type === 'password' && v === '')) body[f.name] = v;
      });
      await api(editId ? `${endpoint}/${editId}` : endpoint, { method: editId ? 'PUT' : 'POST', body });
      notify('success', editId ? 'Cambios guardados correctamente' : `${singular} creado correctamente`);
      setForm(null);
      load();
    } catch (err) {
      if (err.errors) setErrors(Object.fromEntries(err.errors.map((x) => [x.field, x.message])));
      notify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await api(`${endpoint}/${toDelete.id}`, { method: 'DELETE' });
      notify('success', 'Registro eliminado correctamente');
      load();
    } catch (err) {
      notify('error', err.message);
    }
    setToDelete(null);
  };

  const filtered = q || Object.values(fv).some(Boolean);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
        </div>
        {canWrite && <button className="btn primary" onClick={openNew}>+ Nuevo</button>}
      </div>

      <div className="toolbar">
        <input className="search" type="search" placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" />
        {filters.map((f) => (
          <select key={f.name} value={fv[f.name] || ''} onChange={(e) => setFv({ ...fv, [f.name]: e.target.value })} aria-label={f.label}>
            <option value="">{f.label}: todos</option>
            {f.options.map(opt).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ))}
        {filtered && <button className="btn ghost" onClick={() => { setQ(''); setFv({}); }}>Limpiar</button>}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}{canWrite && <th className="actions">Acciones</th>}</tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={columns.length + 1} className="empty">Cargando…</td></tr>}
            {!loading && rows.length === 0 && (
              <tr><td colSpan={columns.length + 1} className="empty">
                {filtered ? 'Ningún registro coincide con la búsqueda. Pruebe con otros criterios.' : `Todavía no hay registros.${canWrite ? ' Presione «+ Nuevo» para crear el primero.' : ''}`}
              </td></tr>
            )}
            {!loading && rows.map((r) => (
              <tr key={r.id}>
                {columns.map((c) => <td key={c.key}>{c.render ? c.render(r[c.key], r) : r[c.key]}</td>)}
                {canWrite && (
                  <td className="actions">
                    <button className="btn small" onClick={() => openEdit(r)}>Editar</button>
                    <button className="btn small danger" onClick={() => setToDelete(r)}>Eliminar</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted count">{rows.length} registro(s)</p>

      {form && (
        <div className="overlay">
          <form className="modal" onSubmit={save} noValidate>
            <div className="modal-head"><h2>{editId ? `Editar ${singular.toLowerCase()}` : `Nuevo ${singular.toLowerCase()}`}</h2></div>
            <div className="modal-body grid">
              {fields.map((f) => (
                <label key={f.name} className={f.full ? 'full' : ''}>
                  <span>{f.label}{f.required && !(editId && f.optionalOnEdit) ? ' *' : ''}</span>
                  {f.type === 'select' ? (
                    <select value={form[f.name] ?? ''} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} className={errors[f.name] ? 'err' : ''}>
                      <option value="">Seleccione…</option>
                      {f.options.map(opt).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : (
                    <input
                      type={f.type === 'number' ? 'number' : f.type || 'text'}
                      value={form[f.name] ?? ''}
                      min={f.min} max={f.max}
                      autoComplete={f.type === 'password' ? 'new-password' : 'off'}
                      placeholder={f.placeholder}
                      onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                      className={errors[f.name] ? 'err' : ''}
                    />
                  )}
                  {errors[f.name] ? <small className="error-text">{errors[f.name]}</small> : f.help && <small className="muted">{editId && f.helpEdit ? f.helpEdit : f.help}</small>}
                </label>
              ))}
            </div>
            <div className="modal-foot">
              <button type="button" className="btn ghost" onClick={() => setForm(null)}>Cancelar</button>
              <button type="submit" className="btn primary" disabled={saving}>{saving ? 'Guardando…' : editId ? 'Guardar cambios' : 'Guardar'}</button>
            </div>
          </form>
        </div>
      )}

      {toDelete && (
        <div className="overlay">
          <div className="modal small-modal" role="alertdialog" aria-modal="true">
            <div className="modal-head"><h2>Eliminar {singular.toLowerCase()}</h2></div>
            <div className="modal-body">
              <p>Se eliminará <b>{toDelete[nameKey]}</b>. Esta acción no se puede deshacer.</p>
            </div>
            <div className="modal-foot">
              <button className="btn ghost" onClick={() => setToDelete(null)}>Cancelar</button>
              <button className="btn danger solid" onClick={confirmDelete}>Sí, eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
