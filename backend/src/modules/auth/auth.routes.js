const router = require('express').Router();
const { authenticate } = require('../../middlewares/auth');
const c = require('./auth.controller');

router.post('/login', c.login);
router.get('/me', authenticate, c.me);

module.exports = router;
