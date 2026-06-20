const express = require('express');
const router = express.Router();
const pracownikController = require('../controllers/pracownikController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// Endpointy dot. klientów i zamówień
router.get('/klienci', verifyToken, authorizeRoles('pracownik'), pracownikController.getWszyscyKlienci);
router.get('/klienci/:id/zamowienia', verifyToken, authorizeRoles('pracownik'), pracownikController.getZamowieniaKlienta);
router.patch('/zamowienia/:id/status', verifyToken, authorizeRoles('pracownik'), pracownikController.zmienStatusZamowienia);
router.get('/zamowienia/statusy', verifyToken, authorizeRoles('pracownik'), pracownikController.getPobraneStatusy);

// Endpointy dot. produktów
router.get('/produkty', verifyToken, authorizeRoles('pracownik'), pracownikController.getAllProdukty);
router.patch('/produkty/:id/stan', verifyToken, authorizeRoles('pracownik'), pracownikController.updateStock);
router.patch('/produkty/:id/widocznosc', verifyToken, authorizeRoles('pracownik'), pracownikController.updateVisibility);

//  Statystyki
router.get('/statystyki', verifyToken, authorizeRoles('pracownik'), pracownikController.getStatystykiHurtowni);

module.exports = router;