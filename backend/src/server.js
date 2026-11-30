const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { exec } = require('child_process');
const express = require('express');
const cors = require('cors');
const { initDb } = require('./config/initDb');
const errorHandler = require('./middlewares/errorHandler');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./modules/auth/auth.routes'));
app.use('/api/usuarios', require('./modules/usuarios/usuarios.routes'));
app.use('/api/carreras', require('./modules/carreras/carreras.routes'));
app.use('/api/materias', require('./modules/materias/materias.routes'));
app.use('/api/mallas', require('./modules/mallas/mallas.routes'));
app.use('/api', (req, res) => res.status(404).json({ message: 'Endpoint no encontrado' }));

// Frontend compilado (SPA)
const dist = path.join(__dirname, '../../frontend/dist');
app.use(express.static(dist));
app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));

app.use(errorHandler);

function openBrowser(url) {
  const cmd = process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
  exec(cmd, () => {});
}

const PORT = Number(process.env.PORT || 3000);
initDb()
  .then(() => app.listen(PORT, () => {
    const url = `http://localhost:${PORT}`;
    console.log(`\n  Sistema de Gestión de Malla Curricular en ${url}\n  (Cierre esta ventana para detener el sistema)\n`);
    if (process.env.OPEN_BROWSER === '1') openBrowser(url);
  }))
  .catch((e) => { console.error('\n[ERROR] ' + e.message + '\n'); process.exit(1); });
