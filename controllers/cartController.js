const CartService = require('../services/cartService');

exports.getCart = async (req, res) => {
    try {
        const items = await CartService.getCartItems(req.user.id);
        res.status(200).json({ cart: items });
    } catch (error) {
        console.error('Error in getCart:', error);
        res.status(500).json({ error: 'Błąd serwera podczas pobierania koszyka.' });
    }
};

exports.addToCart = async (req, res) => {
    try {
        const { produktId, ilosc } = req.body;
        if (!produktId || !ilosc) {
            return res.status(400).json({ error: 'Brak wymaganych pól: produktId, ilosc.' });
        }

        await CartService.addItem(req.user.id, produktId, parseInt(ilosc, 10));
        res.status(200).json({ message: 'Produkt dodany do koszyka.' });
    } catch (error) {
        console.error('Error in addToCart:', error);
        res.status(500).json({ error: 'Błąd serwera podczas dodawania do koszyka.' });
    }
};

exports.updateQuantity = async (req, res) => {
    try {
        const { produktId, ilosc } = req.body;
        if (!produktId || ilosc === undefined) {
            return res.status(400).json({ error: 'Brak wymaganych pól: produktId, ilosc.' });
        }

        await CartService.updateItemQuantity(req.user.id, produktId, parseInt(ilosc, 10));
        res.status(200).json({ message: 'Ilość została zaktualizowana.' });
    } catch (error) {
        console.error('Error in updateQuantity:', error);
        res.status(500).json({ error: 'Błąd serwera podczas aktualizacji ilości.' });
    }
};

exports.removeFromCart = async (req, res) => {
    try {
        const { produktId } = req.params;
        if (!produktId) {
            return res.status(400).json({ error: 'Brak parametru produktId.' });
        }

        await CartService.removeItem(req.user.id, produktId);
        res.status(200).json({ message: 'Produkt usunięty z koszyka.' });
    } catch (error) {
        console.error('Error in removeFromCart:', error);
        res.status(500).json({ error: 'Błąd serwera podczas usuwania z koszyka.' });
    }
};

exports.clearCart = async (req, res) => {
    try {
        await CartService.clearCart(req.user.id);
        res.status(200).json({ message: 'Koszyk został wyczyszczony.' });
    } catch (error) {
        console.error('Error in clearCart:', error);
        res.status(500).json({ error: 'Błąd serwera podczas czyszczenia koszyka.' });
    }
};
