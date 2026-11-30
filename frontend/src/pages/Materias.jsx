import CrudPage from '../components/CrudPage.jsx';
import { useAuth } from '../context.jsx';

const ESTADOS = ['Activa', 'Inactiva'];
const TIPOS = ['Obligatoria', 'Optativa'];

export default function Materias() {
  const { user } = useAuth();
  return (
    <CrudPage
      title="Materias" subtitle="Asignaturas disponibles para armar mallas." singular="Materia" endpoint="/materias" nameKey="nombre"
      canWrite={user.rol !== 'consulta'}
      defaults={{ codigo: '', nombre: '', carga_horaria: '', creditos: '', tipo: 'Obligatoria', estado: 'Activa' }}
      columns={[
        { key: 'codigo', label: 'Código' },
        { key: 'nombre', label: 'Materia' },
        { key: 'carga_horaria', label: 'Carga horaria (h)' },
        { key: 'creditos', label: 'Créditos' },
        { key: 'tipo', label: 'Tipo' },
        { key: 'estado', label: 'Estado', render: (v) => <span className={`badge ${v === 'Activa' ? 'ok' : 'off'}`}>{v}</span> },
      ]}
      filters={[{ name: 'tipo', label: 'Tipo', options: TIPOS }, { name: 'estado', label: 'Estado', options: ESTADOS }]}
      fields={[
        { name: 'codigo', label: 'Código de materia', required: true, pattern: /^[A-Za-z0-9_-]{2,20}$/, patternMsg: '2 a 20 caracteres alfanuméricos' },
        { name: 'nombre', label: 'Nombre de la materia', required: true },
        { name: 'carga_horaria', label: 'Carga horaria (horas)', type: 'number', required: true, min: 1, max: 500 },
        { name: 'creditos', label: 'Créditos académicos', type: 'number', required: true, min: 1, max: 30 },
        { name: 'tipo', label: 'Tipo', type: 'select', required: true, options: TIPOS },
        { name: 'estado', label: 'Estado', type: 'select', required: true, options: ESTADOS },
      ]}
    />
  );
}
