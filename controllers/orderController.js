const orderService = require('../services/orderService');

// Składanie zamówienia (Klient)
exports.placeOrder = async (req, res) => {
    try {
        // req.user pochodzi z middleware verifyToken
        const uzytkownikId = req.user.id; 
        const { koszyk } = req.body; 

        const result = await orderService.createOrder(uzytkownikId, koszyk);
        // Zwracamy 'orderId', ponieważ frontend tego oczekuje w potoku płatności jako orderResponse.orderId
        res.status(201).json({ 
            message: "Zamówienie zostało złożone pomyślnie!", 
            orderId: result.id || result.zamowienieId 
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Historia zamówień (Klient)
exports.getMyOrders = async (req, res) => {
    try {
        const orders = await orderService.getClientOrders(req.user.id);
        // Owijamy w obiekt { orders }, aby pasowało do frontendowego response.data.orders
        res.json({ orders }); 
    } catch (error) {
        res.status(500).json({ error: "Błąd podczas pobierania zamówień" });
    }
};

// Zmiana statusu (Pracownik)
exports.changeStatus = async (req, res) => {
    const { id } = req.params; 
    const { status } = req.body; 

    try {
        await orderService.updateOrderStatus(id, status);
        res.json({ message: "Status zamówienia został zaktualizowany" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Płatność za zamówienie
exports.payOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const { success } = req.body; 

        if (success === undefined) {
            return res.status(400).json({ error: 'Brak flagi success w żądaniu.' });
        }

        
        const updatedOrder = await orderService.processPayment(id, success);
        
        res.status(200).json({ 
            message: success ? 'Płatność zaksięgowana pomyślnie!' : 'Płatność została odrzucona.',
            order: updatedOrder
        });
    } catch (error) {
        console.error('Błąd procesowania płatności:', error);
        res.status(400).json({ error: error.message || 'Błąd serwera podczas płatności.' });
    }
};