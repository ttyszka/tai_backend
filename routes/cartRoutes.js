const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { verifyToken } = require('../middleware/authMiddleware');

// Wszystkie operacje wymagają zalogowania, więc aplikujemy middleware na cały router
router.use(verifyToken);

router.get('/', cartController.getCart);
router.post('/add', cartController.addToCart);
router.put('/update', cartController.updateQuantity);
router.delete('/remove/:produktId', cartController.removeFromCart);
router.delete('/clear', cartController.clearCart);

module.exports = router;