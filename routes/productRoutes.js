const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// Publiczne ścieżki dla klientów
router.get('/', productController.getProducts);

// Chronione ścieżki tylko dla zalogowanych pracowników
router.get('/panel', verifyToken, authorizeRoles('pracownik'), productController.getWorkerProducts);
router.patch('/:id/dostepnosc', verifyToken, authorizeRoles('pracownik'), productController.toggleAvailability);
router.get('/categories', productController.getCategories);

module.exports = router;