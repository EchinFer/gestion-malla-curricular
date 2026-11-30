import { Link } from 'react-router-dom';
import { useAuth } from '../context.jsx';

const MODULES = [
  { to: '/usuarios', t: 'Usuarios', d: 'Cuentas del sistema, roles y estados.', roles: ['administrador'] },
  { to: '/carreras', t: 'Carreras', d: 'Carreras universitarias, facultades y títulos.' },
  { to: '/materias', t: 'Materias', d: 'Asignaturas con carga horaria y créditos.' },
  { to: '/mallas/gestion', t: 'Gestión de Mallas', d: 'Armar la malla por semestres y correlatividades.', roles: ['administrador', 'coordinador'], soon: true },
  { to: '/mallas/consulta', t: 'Consulta de Mallas', d: 'Ver la malla vigente de cada carrera.', soon: true },
];

export default function MainMenu() {
  const { user } = useAuth();
  const visibles = MODULES.filter((m) => !m.roles || m.roles.includes(user.rol));
  return (
    <div className="page">
      <h1>Hola, {user.nombre_completo.split(' ')[0]}</h1>
      <p className="muted">Elija un módulo para comenzar.</p>
      <div className="menu-grid">
        {visibles.map((m) => (
          <Link key={m.to} to={m.to} className={`menu-card ${m.soon ? 'soon' : ''}`}>
            <h3>{m.t}</h3>
            <p>{m.d}</p>
            {m.soon && <span className="badge warn">En construcción</span>}
          </Link>
        ))}
      </div>
    </div>
  );
}
