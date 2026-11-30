// Incremento 2: Gestión y Consulta de Mallas (tablas ya creadas en database.sql).
const router = require('express').Router();
const { authenticate } = require('../../middlewares/auth');

router.use(authenticate);
router.all('*', (req, res) => res.status(501).json({ message: 'Módulo en construcción (Incremento 2)' }));

module.exports = router;
