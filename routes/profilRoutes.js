const express = require('express');
const router = express.Router();
const profilController = require('../controllers/profilController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/', verifyToken, profilController.getProfil);
router.put('/', verifyToken, profilController.updateProfil);

module.exports = router;