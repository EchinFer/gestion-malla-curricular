const { crudRouter } = require('../crud');
module.exports = crudRouter(require('./materias.controller'), { write: ['administrador', 'coordinador'] });
