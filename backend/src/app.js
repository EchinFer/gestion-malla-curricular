const express = require('express');
const cors = require('cors');
const errorHandler = require('./middlewares/errorHandler');

const app = express();
if (!process.env.VERCEL) app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./modules/auth/auth.routes'));
app.use('/api/usuarios', require('./modules/usuarios/usuarios.routes'));
app.use('/api/carreras', require('./modules/carreras/carreras.routes'));
app.use('/api/materias', require('./modules/materias/materias.routes'));
app.use('/api/mallas', require('./modules/mallas/mallas.routes'));
app.use('/api', (req, res) => res.status(404).json({ message: 'Endpoint no encontrado' }));

app.use('/api', errorHandler);
module.exports = app;
