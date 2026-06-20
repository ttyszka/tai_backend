const db = require('../config/db');

// Pobieranie produktów z opcjonalnymi filtrami (dla Klienta)
const getProducts = async (filters) => {
    const { szukaj, kategoria, tylkoDostepne } = filters;
    let query = 'SELECT * FROM produkty WHERE 1=1';
    const queryParams = [];

    if (szukaj) {
        query += ' AND (nazwa LIKE ? OR opis LIKE ?)';
        queryParams.push(`%${szukaj}%`, `%${szukaj}%`);
    }

    if (kategoria) {
        query += ' AND kategoria = ?';
        queryParams.push(kategoria);
    }

    // Klient domyślnie widzi tylko dostępne produkty
    if (tylkoDostepne === 'true' || tylkoDostepne === undefined) {
        query += ' AND dostepny = TRUE';
    }

    const [rows] = await db.query(query, queryParams);
    return rows;
};

// Pobieranie WSZYSTKICH produktów (dla Pracownika - w tym niedostępnych)
const getAllProductsForWorker = async () => {
    const [rows] = await db.query('SELECT * FROM produkty');
    return rows;
};

// Zmiana dostępności produktu (dla Pracownika)
const updateProductAvailability = async (id, dostepny) => {
    const [result] = await db.query(
        'UPDATE produkty SET dostepny = ? WHERE id = ?',
        [dostepny, id]
    );
    
    if (result.affectedRows === 0) {
        throw new Error("Produkt o podanym ID nie istnieje");
    }
    
    return { success: true };
};

const getCategories = async () => {
    // Pobiera tylko te kategorie, które faktycznie są przypisane do jakiegoś produktu
    const [rows] = await db.query('SELECT DISTINCT kategoria FROM produkty WHERE kategoria IS NOT NULL AND dostepny = TRUE');
    return rows.map(row => row.kategoria); // Zwróci tablicę stringów, np. ['krajowe', 'jagodowe']
};

module.exports = {
    getProducts,
    getAllProductsForWorker,
    updateProductAvailability,
    getCategories
};
