const { crudRouter } = require('../crud');
module.exports = crudRouter(require('./carreras.controller'), { write: ['administrador', 'coordinador'] });
