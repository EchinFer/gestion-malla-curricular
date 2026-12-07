const router = require('express').Router();
const { authenticate, authorize } = require('../../middlewares/auth');
const { wrap } = require('../crud');
const mallas = require('./mallas.controller');

router.use(authenticate, authorize('administrador', 'coordinador'));
router.get('/', wrap(mallas.list));
router.get('/:id', wrap(mallas.detail));
router.post('/', wrap(mallas.create));
router.put('/:id', wrap(mallas.update));
router.delete('/:id', wrap(mallas.remove));

module.exports = router;
