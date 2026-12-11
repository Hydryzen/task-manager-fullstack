const express = require('express');
const router = express.Router();
const proyectoController = require('../controllers/proyectoController');
const verificarToken = require('../middlewares/auth');

router.use(verificarToken);

router.get('/', proyectoController.obtenerProyectos);
router.post('/', proyectoController.crearProyecto);
router.put('/:id', proyectoController.actualizarProyecto);
router.delete('/:id', proyectoController.borrarProyecto);

module.exports = router;