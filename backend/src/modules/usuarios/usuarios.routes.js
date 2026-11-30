const { crudRouter } = require('../crud');
const all = ['administrador'];
module.exports = crudRouter(require('./usuarios.controller'), { read: all, write: all });
