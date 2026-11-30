import CrudPage from '../components/CrudPage.jsx';
import { useAuth } from '../context.jsx';

const ESTADOS = ['Activa', 'Inactiva'];

export default function Carreras() {
  const { user } = useAuth();
  return (
    <CrudPage
      title="Carreras" subtitle="Carreras universitarias de la institución." singular="Carrera" endpoint="/carreras" nameKey="nombre"
      canWrite={user.rol !== 'consulta'}
      defaults={{ codigo: '', nombre: '', facultad: '', duracion_semestres: '', titulo_otorga: '', estado: 'Activa' }}
      columns={[
        { key: 'codigo', label: 'Código' },
        { key: 'nombre', label: 'Carrera' },
        { key: 'facultad', label: 'Facultad / Depto.' },
        { key: 'duracion_semestres', label: 'Semestres' },
        { key: 'titulo_otorga', label: 'Título que otorga' },
        { key: 'estado', label: 'Estado', render: (v) => <span className={`badge ${v === 'Activa' ? 'ok' : 'off'}`}>{v}</span> },
      ]}
      filters={[{ name: 'estado', label: 'Estado', options: ESTADOS }]}
      fields={[
        { name: 'codigo', label: 'Código de carrera', required: true, pattern: /^[A-Za-z0-9_-]{2,20}$/, patternMsg: '2 a 20 caracteres alfanuméricos' },
        { name: 'duracion_semestres', label: 'Duración (semestres)', type: 'number', required: true, min: 1, max: 20 },
        { name: 'nombre', label: 'Nombre de la carrera', required: true, full: true },
        { name: 'facultad', label: 'Facultad / Departamento', required: true, full: true },
        { name: 'titulo_otorga', label: 'Título que otorga', required: true, full: true },
        { name: 'estado', label: 'Estado', type: 'select', required: true, options: ESTADOS },
      ]}
    />
  );
}
