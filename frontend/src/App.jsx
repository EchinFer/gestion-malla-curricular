import { Routes, Route, Navigate, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './context.jsx';
import HelpLayer from './components/HelpLayer.jsx';
import Login from './pages/Login.jsx';
import MainMenu from './pages/MainMenu.jsx';
import Usuarios from './pages/Usuarios.jsx';
import Carreras from './pages/Carreras.jsx';
import Materias from './pages/Materias.jsx';
import EnConstruccion from './pages/EnConstruccion.jsx';

const ROL = { administrador: 'Administrador', coordinador: 'Coordinador', consulta: 'Consulta' };

function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const { pathname } = useLocation();
  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">Malla Curricular</Link>
        <div className="grow" />
        <span className="who">{user.nombre_completo} · <b>{ROL[user.rol]}</b></span>
        {pathname !== '/' && <Link className="btn ghost" to="/">← Menú</Link>}
        <button className="btn ghost" onClick={() => { logout(); nav('/login'); }}>Salir</button>
      </header>
      <main className="content"><Outlet /></main>
    </div>
  );
}

function Private({ roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.rol)) return <Navigate to="/" replace />;
  return <Layout />;
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Private />}>
          <Route path="/" element={<MainMenu />} />
          <Route path="/carreras" element={<Carreras />} />
          <Route path="/materias" element={<Materias />} />
          <Route path="/mallas/consulta" element={<EnConstruccion title="Consulta de Mallas" />} />
        </Route>
        <Route element={<Private roles={['administrador']} />}>
          <Route path="/usuarios" element={<Usuarios />} />
        </Route>
        <Route element={<Private roles={['administrador', 'coordinador']} />}>
          <Route path="/mallas/gestion" element={<EnConstruccion title="Gestión de Mallas Curriculares" />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <HelpLayer />
    </>
  );
}
