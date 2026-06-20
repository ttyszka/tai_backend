const db = require('../config/db');

const CartService = {
    // Funkcja pomocnicza 
    async getOrCreateCartId(userId) {
        const [carts] = await db.query('SELECT id FROM koszyk WHERE uzytkownik_id = ?', [userId]);
        if (carts.length > 0) return carts[0].id;

        const [result] = await db.query('INSERT INTO koszyk (uzytkownik_id) VALUES (?)', [userId]);
        return result.insertId;
    },

    // Pobieranie pozycji z bazy
    async getCartItems(userId) {
        const cartId = await this.getOrCreateCartId(userId);
        const [items] = await db.query(`
            SELECT pk.produkt_id AS id, p.nazwa, p.cena, p.foto, p.jednostka, pk.ilosc AS quantity 
            FROM pozycje_koszyka pk
            JOIN produkty p ON pk.produkt_id = p.id
            WHERE pk.koszyk_id = ?
        `, [cartId]);
        return items;
    },

    // Dodawanie/Zwiększanie ilości
    async addItem(userId, produktId, ilosc) {
        const cartId = await this.getOrCreateCartId(userId);
        await db.query(`
            INSERT INTO pozycje_koszyka (koszyk_id, produkt_id, ilosc) 
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE ilosc = ilosc + ?
        `, [cartId, produktId, ilosc, ilosc]);
    },

    // Aktualizacja sztywnej ilości
    async updateItemQuantity(userId, produktId, ilosc) {
        const cartId = await this.getOrCreateCartId(userId);
        
        if (ilosc <= 0) {
            return await this.removeItem(userId, produktId);
        }

        await db.query(
            'UPDATE pozycje_koszyka SET ilosc = ? WHERE koszyk_id = ? AND produkt_id = ?', 
            [ilosc, cartId, produktId]
        );
    },

    // Usunięcie wiersza
    async removeItem(userId, produktId) {
        const cartId = await this.getOrCreateCartId(userId);
        await db.query(
            'DELETE FROM pozycje_koszyka WHERE koszyk_id = ? AND produkt_id = ?', 
            [cartId, produktId]
        );
    },

    async clearCart(userId) {
    const [carts] = await db.query('SELECT id FROM koszyk WHERE uzytkownik_id = ?', [userId]);
    if (carts.length > 0) {
        await db.query('DELETE FROM pozycje_koszyka WHERE koszyk_id = ?', [carts[0].id]);
    }
    return true;
}
};

module.exports = CartService;