const db = require('../config/db');

// SKŁADANIE ZAMÓWIENIA (Transakcja SQL)
const createOrder = async (uzytkownikId, koszyk) => {
    if (!koszyk || koszyk.length === 0) {
        throw new Error("Koszyk nie może być pusty");
    }

    // Pobieramy połączenie z puli do obsługi transakcji
    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction();

        let razemZaCalosc = 0;
        const pozycjeDoZapisu = [];

        // 1. Walidacja produktów i obliczanie ceny
        for (const element of koszyk) {
            const [rows] = await connection.query('SELECT cena, dostepny FROM produkty WHERE id = ?', [element.produkt_id]);
            
            if (rows.length === 0) {
                throw new Error(`Produkt o ID ${element.produkt_id} nie istnieje`);
            }
            
            const produkt = rows[0];
            if (!produkt.dostepny) {
                throw new Error(`Produkt o ID ${element.produkt_id} jest obecnie niedostępny w hurtowni`);
            }

            const cenaZaSztuke = produkt.cena;
            const kosztPozycji = cenaZaSztuke * element.ilosc;
            razemZaCalosc += kosztPozycji;

            pozycjeDoZapisu.push({
                produkt_id: element.produkt_id,
                ilosc: element.ilosc,
                cena_za_sztuke: cenaZaSztuke
            });
        }

        // 2. Wstawienie głównego zamówienia
        const [orderResult] = await connection.query(
            'INSERT INTO zamowienia (uzytkownik_id, razem, status) VALUES (?, ?, ?)',
            [uzytkownikId, razemZaCalosc, 'nowe']
        );
        
        const zamowienieId = orderResult.insertId;

        // 3. Wstawienie wszystkich pozycji zamówienia
        for (const pozycja of pozycjeDoZapisu) {
            await connection.query(
                'INSERT INTO pozycje_zamowienia (zamowienie_id, produkt_id, ilosc, cena_za_sztuke) VALUES (?, ?, ?, ?)',
                [zamowienieId, pozycja.produkt_id, pozycja.ilosc, pozycja.cena_za_sztuke]
            );
        }

        // Jeśli wszystko się udało – zatwierdzamy w bazie
        await connection.commit();
        return { success: true, zamowienieId };

    } catch (error) {
        // Jeśli wystąpił jakikolwiek błąd – cofamy całą operację
        await connection.rollback();
        throw error;
    } finally {
        // Zawsze zwalniamy połączenie z powrotem do puli
        connection.release();
    }
};

// PODGLĄD ZAMÓWIEŃ KLIENTA
const getClientOrders = async (uzytkownikId) => {
    const [rows] = await db.query(
        'SELECT * FROM zamowienia WHERE uzytkownik_id = ? ORDER BY data_zlozenia DESC',
        [uzytkownikId]
    );
    return rows;
};

// ZMIANA STATUSU ZAMÓWIENIA (Dla Pracownika)
const updateOrderStatus = async (zamowienieId, nowyStatus) => {
    const dopuszczalneStatusy = ['nowe', 'w realizacji', 'wyslane', 'anulowane'];
    if (!dopuszczalneStatusy.includes(nowyStatus)) {
        throw new Error("Nieprawidłowy status zamówienia");
    }

    const [result] = await db.query(
        'UPDATE zamowienia SET status = ? WHERE id = ?',
        [nowyStatus, zamowienieId]
    );

    if (result.affectedRows === 0) {
        throw new Error("Zamówienie o podanym ID nie istnieje");
    }

    return { success: true };
};



const processPayment = async (orderId, success) => {
    const statusPlatnosci = success ? 'oplacone' : 'odrzucone';
    const statusZamowienia = success ? 'w realizacji' : 'nowe';

    // Aktualizujemy zamówienie w bazie
    const [result] = await db.query(`
        UPDATE zamowienia 
        SET status_platnosci = ?, status = ? 
        WHERE id = ?
    `, [statusPlatnosci, statusZamowienia, orderId]);

    if (result.affectedRows === 0) {
        throw new Error('Nie znaleziono zamówienia o podanym ID.');
    }

    return { id: orderId, status_platnosci: statusPlatnosci, status: statusZamowienia };
}

module.exports = {
    createOrder,
    getClientOrders,
    updateOrderStatus,
    processPayment
};

