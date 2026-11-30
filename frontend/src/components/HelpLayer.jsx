import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MANUALS, MANUAL_BY_PATH } from '../manuals.js';

// Intercepta F1 en TODAS las pantallas y muestra el manual de la pantalla actual.
export default function HelpLayer() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const manual = MANUALS[MANUAL_BY_PATH[pathname] || 'menu'];

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'F1') { e.preventDefault(); setOpen((o) => !o); }
      else if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <>
      <button className="help-fab" onClick={() => setOpen(true)} title="Abrir el manual de esta pantalla">
        [F1] Manual de Usuario
      </button>
      {open && (
        <div className="overlay" onClick={() => setOpen(false)}>
          <div className="modal manual" role="dialog" aria-modal="true" aria-label={manual.titulo} onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2>{manual.titulo}</h2>
              <button className="btn ghost" onClick={() => setOpen(false)} aria-label="Cerrar manual">✕</button>
            </div>
            <div className="modal-body">
              <p className="lead">{manual.intro}</p>
              {manual.secciones.map((s) => (
                <section key={s.t}>
                  <h3>{s.t}</h3>
                  <ol>{s.p.map((x, i) => <li key={i}>{x}</li>)}</ol>
                </section>
              ))}
            </div>
            <div className="modal-foot"><button className="btn primary" onClick={() => setOpen(false)}>Entendido</button></div>
          </div>
        </div>
      )}
    </>
  );
}
