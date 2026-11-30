import CrudPage from '../components/CrudPage.jsx';

const ROLES = [{ value: 'administrador', label: 'Administrador' }, { value: 'coordinador', label: 'Coordinador de Carrera' }, { value: 'consulta', label: 'Consulta' }];
const label = (v) => ROLES.find((r) => r.value === v)?.label || v;

export default function Usuarios() {
  return (
    <CrudPage
      title="Usuarios" subtitle="Cuentas con acceso al sistema." singular="Usuario" endpoint="/usuarios" nameKey="username" canWrite
      defaults={{ username: '', nombre_completo: '', email: '', rol: '', estado: 'Activo', password: '' }}
      columns={[
        { key: 'username', label: 'Usuario' },
        { key: 'nombre_completo', label: 'Nombre completo' },
        { key: 'email', label: 'Correo' },
        { key: 'rol', label: 'Rol', render: label },
        { key: 'estado', label: 'Estado', render: (v) => <span className={`badge ${v === 'Activo' ? 'ok' : 'off'}`}>{v}</span> },
      ]}
      filters={[{ name: 'rol', label: 'Rol', options: ROLES }, { name: 'estado', label: 'Estado', options: ['Activo', 'Inactivo'] }]}
      fields={[
        { name: 'username', label: 'Usuario', required: true, pattern: /^[A-Za-z0-9_.-]{3,30}$/, patternMsg: '3 a 30 caracteres: letras, números, . _ -' },
        { name: 'nombre_completo', label: 'Nombre completo', required: true },
        { name: 'email', label: 'Correo', required: true, full: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, patternMsg: 'Correo electrónico inválido' },
        { name: 'rol', label: 'Rol', type: 'select', required: true, options: ROLES },
        { name: 'estado', label: 'Estado', type: 'select', required: true, options: ['Activo', 'Inactivo'] },
        { name: 'password', label: 'Contraseña', type: 'password', required: true, optionalOnEdit: true, minLength: 6, full: true, help: 'Mínimo 6 caracteres.', helpEdit: 'Déjela vacía para conservar la actual.' },
      ]}
    />
  );
}
