const express = require('express');
const router = express.Router();
const workerController = require('../controllers/workerController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// Obie ścieżki są ściśle chronione dla Pracowników
router.get('/uzytkownicy', verifyToken, authorizeRoles('pracownik'), workerController.getUsersList);
router.get('/statystyki', verifyToken, authorizeRoles('pracownik'), workerController.getStats);

module.exports = router;