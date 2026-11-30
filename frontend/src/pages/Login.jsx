import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const [f, setF] = useState({ username: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (!f.username.trim() || !f.password) { setErr('Ingrese su usuario y su contraseña'); return; }
    setBusy(true); setErr('');
    try {
      const r = await api('/auth/login', { method: 'POST', body: f });
      login(r.token, r.user);
    } catch (x) {
      setErr(x.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-side">
        <h1>Gestión de<br />Malla Curricular</h1>
        <p>Carreras, materias y sus planes de estudio, en un solo lugar.</p>
      </div>
      <form className="login-card" onSubmit={submit} noValidate>
        <h2>Iniciar sesión</h2>
        <label><span>Usuario</span>
          <input autoFocus value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} autoComplete="username" />
        </label>
        <label><span>Contraseña</span>
          <input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="current-password" />
        </label>
        {err && <div className="alert" role="alert">{err}</div>}
        <button className="btn primary block" disabled={busy}>{busy ? 'Verificando…' : 'Ingresar'}</button>
      </form>
    </div>
  );
}
