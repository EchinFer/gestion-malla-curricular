const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { exec } = require('child_process');
const { initDb } = require('./config/initDb');
const errorHandler = require('./middlewares/errorHandler');

const app = require('./app');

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
