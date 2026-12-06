const express = require('express');
const router = express.Router();
const repertorioController = require('../controllers/repertorioController');

router.get('/repertorio', repertorioController.exibirPagina);
router.get('/api/repertorio/buscar', repertorioController.buscar);
router.get('/api/repertorio/detalhes/:id', repertorioController.detalhes);
router.post('/api/repertorio/salvar', repertorioController.salvar);
router.patch('/api/repertorio/:id/status', repertorioController.alternarStatus);
router.delete('/api/repertorio/:id', repertorioController.remover);

module.exports = router;
