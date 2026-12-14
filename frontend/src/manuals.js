// Manuales de usuario contextuales (se muestran con F1 en cada pantalla).
const ATAJOS = { t: 'Atajos de teclado', p: ['F1: abrir o cerrar este manual.', 'Esc: cerrar cualquier ventana abierta.'] };

const crud = (ent, plural, campos, extra) => ({
  titulo: `Manual de Usuario: ${plural}`,
  intro: `Esta pantalla permite administrar ${plural.toLowerCase()} (alta, consulta, modificación y eliminación). ${extra}`,
  secciones: [
    { t: 'Consulta y búsqueda', p: [
      'Al ingresar se muestra el listado completo.',
      'Escriba en el cuadro de búsqueda: el listado se filtra automáticamente.',
      'Use los filtros desplegables para acotar por estado u otros criterios. «Limpiar» restablece la vista.' ] },
    { t: `Alta de ${ent}`, p: [
      'Presione el botón «+ Nuevo».',
      `Complete los campos: ${campos}. Los marcados con * son obligatorios.`,
      'Presione «Guardar». Si hay errores, verá el motivo en rojo bajo cada campo. Al guardar con éxito aparece una notificación verde y el registro se agrega al listado.' ] },
    { t: `Modificación de ${ent}`, p: [
      'En la fila deseada presione «Editar».',
      'Cambie los datos necesarios en el formulario.',
      'Presione «Guardar cambios». Para descartar, presione «Cancelar».' ] },
    { t: `Eliminación de ${ent}`, p: [
      'En la fila deseada presione «Eliminar».',
      'Se abrirá un mensaje de confirmación: presione «Sí, eliminar» para continuar o «Cancelar» para conservar el registro.',
      'La eliminación no se puede deshacer. Si el registro está en uso en otros datos, el sistema lo informará y no lo eliminará.' ] },
    ATAJOS,
  ],
});

export const MANUALS = {
  login: {
    titulo: 'Manual de Usuario: Inicio de sesión',
    intro: 'Desde esta pantalla se accede al sistema con su cuenta.',
    secciones: [
      { t: 'Ingresar al sistema', p: [
        'Escriba su nombre de usuario y su contraseña.',
        'Presione «Ingresar» o la tecla Enter.',
        'Si los datos son correctos, accederá al Menú Principal. Si no, verá un mensaje de error: revise los datos e intente de nuevo.',
        'Si su usuario figura como inactivo, solicite la activación al administrador.' ] },
      { t: 'Operaciones ABM', p: ['Esta pantalla no tiene altas, modificaciones ni eliminaciones. Esas operaciones están disponibles en Usuarios, Carreras y Materias una vez dentro.'] },
      ATAJOS,
    ],
  },
  menu: {
    titulo: 'Manual de Usuario: Menú Principal',
    intro: 'El Menú Principal reúne los módulos a los que su rol tiene acceso.',
    secciones: [
      { t: 'Navegar entre módulos', p: [
        'Haga clic en la tarjeta del módulo que desea abrir.',
        'Gestión de Mallas está disponible para Administrador y Coordinador. Consulta de Mallas permite revisar los planes con cualquier cuenta autenticada.',
        'El módulo Usuarios solo lo ve el rol Administrador.',
        'Desde cualquier módulo, el botón «← Menú» lo devuelve a esta pantalla.' ] },
      { t: 'Cerrar sesión', p: ['Presione «Salir» en la barra superior.'] },
      { t: 'Operaciones ABM', p: ['El alta, consulta, modificación y eliminación se realizan dentro de cada módulo; presione F1 allí para ver el manual específico.'] },
      ATAJOS,
    ],
  },
  usuarios: crud('usuario', 'Usuarios', 'usuario, nombre completo, correo, rol (Administrador, Coordinador o Consulta), estado y contraseña (mínimo 6 caracteres)', 'Solo el rol Administrador accede a este módulo. En la modificación, deje la contraseña vacía para conservar la actual. No puede eliminarse ni desactivarse a sí mismo.'),
  carreras: crud('carrera', 'Carreras', 'código, nombre, facultad o departamento, duración en semestres (1 a 20), título que otorga y estado', 'Los roles Administrador y Coordinador pueden modificar; el rol Consulta solo puede consultar.'),
  materias: crud('materia', 'Materias', 'código, nombre, carga horaria (horas), créditos académicos, tipo (Obligatoria u Optativa) y estado', 'Los roles Administrador y Coordinador pueden modificar; el rol Consulta solo puede consultar.'),
  'mallas-gestion': {
    titulo: 'Manual de Usuario: Gestión de Mallas Curriculares',
    intro: 'Cree y mantenga los planes de estudio por carrera. Acceso para Administrador y Coordinador.',
    secciones: [
      { t: 'Alta', p: ['Presione «Nueva malla» y elija la carrera. Ingrese el nombre, el año de vigencia y, si corresponde, la resolución.', 'Seleccione una materia y un semestre, y presione «Agregar materia». Repita para completar el plan.'] },
      { t: 'Correlatividades', p: ['Seleccione una materia y un prerrequisito que ya esté en la malla en un semestre anterior. Presione «Agregar correlatividad» y luego «Guardar malla».'] },
      { t: 'Consulta y modificación', p: ['Filtre por carrera. Use «Ver» para revisar el plan o «Editar» para cambiar sus datos, semestres y correlatividades. Guarde al terminar.'] },
      { t: 'Eliminación', p: ['Presione «Eliminar» y confirme. Se borran las asignaciones y correlatividades de esa malla. Los registros de Carreras y Materias se conservan.'] },
      ATAJOS,
    ],
  },
  'mallas-consulta': {
    titulo: 'Manual de Usuario: Consulta de Mallas',
    intro: 'Consulte los planes de estudio por carrera, vigencia y semestre.',
    secciones: [
      { t: 'Elegir una malla', p: ['Seleccione una carrera. El sistema elige el plan vigente más reciente, si existe. Puede seleccionar otro año o una malla histórica en «Plan de estudio».'] },
      { t: 'Revisar materias y prerrequisitos', p: ['Use «Semestre» para filtrar las materias. Cada fila muestra el código, tipo, créditos, carga horaria y prerrequisitos.'] },
      { t: 'Cambiar un plan', p: ['Los roles Administrador y Coordinador pueden editar los planes desde Gestión de Mallas, en el Menú Principal.'] },
      ATAJOS,
    ],
  },
};

export const MANUAL_BY_PATH = {
  '/login': 'login', '/': 'menu', '/usuarios': 'usuarios', '/carreras': 'carreras',
  '/materias': 'materias', '/mallas/gestion': 'mallas-gestion', '/mallas/consulta': 'mallas-consulta',
};
