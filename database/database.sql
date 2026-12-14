-- =====================================================================
-- Gestión de Malla Curricular - Esquema + datos semilla (PostgreSQL 13+)
-- El backend ejecuta este script automáticamente si la BD está vacía.
-- =====================================================================
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE usuarios (
  id              SERIAL PRIMARY KEY,
  username        VARCHAR(30)  NOT NULL UNIQUE,
  nombre_completo VARCHAR(100) NOT NULL,
  email           VARCHAR(120) NOT NULL UNIQUE,
  password_hash   VARCHAR(100) NOT NULL,
  rol             VARCHAR(20)  NOT NULL CHECK (rol IN ('administrador','coordinador','consulta')),
  estado          VARCHAR(10)  NOT NULL DEFAULT 'Activo' CHECK (estado IN ('Activo','Inactivo')),
  created_at      TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE carreras (
  id                  SERIAL PRIMARY KEY,
  codigo              VARCHAR(20)  NOT NULL UNIQUE,
  nombre              VARCHAR(120) NOT NULL,
  facultad            VARCHAR(120) NOT NULL,
  duracion_semestres  INT          NOT NULL CHECK (duracion_semestres BETWEEN 1 AND 20),
  titulo_otorga       VARCHAR(150) NOT NULL,
  estado              VARCHAR(10)  NOT NULL DEFAULT 'Activa' CHECK (estado IN ('Activa','Inactiva'))
);

CREATE TABLE materias (
  id             SERIAL PRIMARY KEY,
  codigo         VARCHAR(20)  NOT NULL UNIQUE,
  nombre         VARCHAR(120) NOT NULL,
  carga_horaria  INT          NOT NULL CHECK (carga_horaria BETWEEN 1 AND 500),
  creditos       INT          NOT NULL CHECK (creditos BETWEEN 1 AND 30),
  tipo           VARCHAR(12)  NOT NULL CHECK (tipo IN ('Obligatoria','Optativa')),
  estado         VARCHAR(10)  NOT NULL DEFAULT 'Activa' CHECK (estado IN ('Activa','Inactiva'))
);

-- ---------- Preparación Incremento 2 ----------
CREATE TABLE mallas_curriculares (
  id             SERIAL PRIMARY KEY,
  carrera_id     INT          NOT NULL REFERENCES carreras(id) ON DELETE RESTRICT,
  nombre         VARCHAR(120) NOT NULL,
  anio_vigencia  INT          NOT NULL CHECK (anio_vigencia BETWEEN 1990 AND 2100),
  resolucion     VARCHAR(60),
  estado         VARCHAR(10)  NOT NULL DEFAULT 'Vigente' CHECK (estado IN ('Vigente','Histórica')),
  UNIQUE (carrera_id, anio_vigencia)
);

CREATE TABLE malla_detalle (
  id          SERIAL PRIMARY KEY,
  malla_id    INT NOT NULL REFERENCES mallas_curriculares(id) ON DELETE CASCADE,
  materia_id  INT NOT NULL REFERENCES materias(id) ON DELETE RESTRICT,
  semestre    INT NOT NULL CHECK (semestre BETWEEN 1 AND 20),
  UNIQUE (malla_id, materia_id)
);

CREATE TABLE correlatividades (
  id               SERIAL PRIMARY KEY,
  malla_id         INT NOT NULL REFERENCES mallas_curriculares(id) ON DELETE CASCADE,
  materia_id       INT NOT NULL REFERENCES materias(id) ON DELETE RESTRICT,
  prerrequisito_id INT NOT NULL REFERENCES materias(id) ON DELETE RESTRICT,
  CHECK (materia_id <> prerrequisito_id),
  UNIQUE (malla_id, materia_id, prerrequisito_id)
);

CREATE INDEX idx_malla_detalle_malla ON malla_detalle(malla_id);
CREATE INDEX idx_correlatividades_malla ON correlatividades(malla_id);

-- ---------- Datos semilla ----------
INSERT INTO usuarios (username, nombre_completo, email, password_hash, rol, estado) VALUES
 ('admin',       'Administrador del Sistema', 'admin@universidad.edu',       crypt('admin123',      gen_salt('bf',10)), 'administrador', 'Activo'),
 ('coordinador', 'María Benítez',             'coordinador@universidad.edu', crypt('coord123',      gen_salt('bf',10)), 'coordinador',   'Activo'),
 ('consulta',    'Carlos Giménez',            'consulta@universidad.edu',    crypt('consulta123',   gen_salt('bf',10)), 'consulta',      'Activo');

INSERT INTO carreras (codigo, nombre, facultad, duracion_semestres, titulo_otorga, estado) VALUES
 ('INF',  'Ingeniería en Informática',            'Facultad de Ciencias y Tecnología', 10, 'Ingeniero en Informática',            'Activa'),
 ('ADM',  'Licenciatura en Administración',       'Facultad de Ciencias Económicas',    8, 'Licenciado en Administración',         'Activa'),
 ('DER',  'Derecho',                              'Facultad de Derecho',               10, 'Abogado',                              'Activa'),
 ('ARQ',  'Arquitectura y Urbanismo',             'Facultad de Arquitectura',          10, 'Arquitecto',                           'Inactiva');

INSERT INTO materias (codigo, nombre, carga_horaria, creditos, tipo, estado) VALUES
 ('MAT101', 'Matemática I',                        90, 6, 'Obligatoria', 'Activa'),
 ('MAT102', 'Matemática II',                       90, 6, 'Obligatoria', 'Activa'),
 ('PRO101', 'Introducción a la Programación',      90, 6, 'Obligatoria', 'Activa'),
 ('PRO102', 'Programación Orientada a Objetos',    90, 6, 'Obligatoria', 'Activa'),
 ('BDD201', 'Diseño de Bases de Datos Relacionales', 80, 5, 'Obligatoria', 'Activa'),
 ('EST201', 'Estadística',                         60, 4, 'Obligatoria', 'Activa'),
 ('ING101', 'Inglés Técnico',                      45, 3, 'Obligatoria', 'Activa'),
 ('RED301', 'Redes de Computadoras',               80, 5, 'Obligatoria', 'Activa'),
 ('IAR401', 'Inteligencia Artificial',             60, 4, 'Optativa',    'Activa'),
 ('MOV401', 'Programación para Dispositivos Móviles', 60, 4, 'Optativa', 'Activa'),
 ('ETI301', 'Ética Profesional',                   30, 2, 'Obligatoria', 'Activa'),
 ('HIS101', 'Historia del Pensamiento',            30, 2, 'Optativa',    'Inactiva');

-- Plan de ejemplo para la demostración académica.
WITH plan AS (
  INSERT INTO mallas_curriculares (carrera_id,nombre,anio_vigencia,estado)
    SELECT id,'Plan de demostración · Informática',2026,'Vigente'
      FROM carreras WHERE codigo='INF'
       AND NOT EXISTS (SELECT 1 FROM mallas_curriculares)
    ON CONFLICT (carrera_id,anio_vigencia) DO NOTHING
    RETURNING id
), subjects AS (
  INSERT INTO malla_detalle (malla_id,materia_id,semestre)
    SELECT p.id,m.id,v.semestre FROM plan p
    CROSS JOIN (VALUES ('MAT101',1),('PRO101',1),('MAT102',2),('PRO102',2),('BDD201',3)) v(codigo,semestre)
    JOIN materias m ON m.codigo=v.codigo
  RETURNING malla_id,materia_id
)
INSERT INTO correlatividades (malla_id,materia_id,prerrequisito_id)
  SELECT p.id,m.id,a.id FROM plan p
  CROSS JOIN (VALUES ('MAT102','MAT101'),('PRO102','PRO101'),('BDD201','PRO102')) v(materia,prerrequisito)
  JOIN materias m ON m.codigo=v.materia
  JOIN materias a ON a.codigo=v.prerrequisito
  JOIN subjects sm ON sm.malla_id=p.id AND sm.materia_id=m.id
  JOIN subjects sa ON sa.malla_id=p.id AND sa.materia_id=a.id;
