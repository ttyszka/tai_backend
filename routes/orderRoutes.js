const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// Ścieżki dla zalogowanych Klientów
router.post('/', verifyToken, authorizeRoles('klient'), orderController.placeOrder);
router.get('/moje', verifyToken, authorizeRoles('klient'), orderController.getMyOrders);
router.post('/:id/pay',verifyToken, orderController.payOrder);

// Ścieżki dla zalogowanych Pracowników
router.patch('/:id/status', verifyToken, authorizeRoles('pracownik'), orderController.changeStatus);

module.exports = router;