const router = require('express').Router();
const { authenticate, authorize } = require('../../middlewares/auth');
const { wrap } = require('../crud');
const mallas = require('./mallas.controller');
const consulta = require('./consulta.controller');

router.use(authenticate);
router.get('/consulta', authorize('administrador', 'coordinador', 'consulta'), wrap(consulta.list));
router.get('/consulta/:id', authorize('administrador', 'coordinador', 'consulta'), wrap(consulta.detail));
router.use(authorize('administrador', 'coordinador'));
router.get('/', wrap(mallas.list));
router.get('/:id', wrap(mallas.detail));
router.post('/', wrap(mallas.create));
router.put('/:id', wrap(mallas.update));
router.delete('/:id', wrap(mallas.remove));

module.exports = router;
