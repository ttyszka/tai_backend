
const pracownikService = require('../services/pracownikService');



exports.getWszyscyKlienci = async (req, res) => {
    try {
        const klienci = await pracownikService.getKlienciZProfilami();
        return res.status(200).json(klienci);
    } catch (error) {
        console.error('Błąd w pracownikController:', error);
        return res.status(500).json({ error: 'Wystąpił wewnętrzny błąd serwera podczas pobierania danych.' });
    }
};

exports.getZamowieniaKlienta = async (req, res) => {
    try {
        const klientId = req.params.id;
        const zamowienia = await pracownikService.getZamowieniaKlienta(klientId);
        return res.status(200).json(zamowienia);
    } catch (error) {
        console.error('Błąd w getZamowieniaKlienta:', error);
        return res.status(500).json({ error: 'Wystąpił błąd serwera podczas pobierania zamówień.' });
    }
};

exports.zmienStatusZamowienia = async (req, res) => {
    try {
        const zamowienieId = req.params.id;
        const { status } = req.body;
        const dozwoloneStatusy = ['nowe', 'w realizacji', 'wyslane', 'anulowane'];
        if (!dozwoloneStatusy.includes(status)) {
            return res.status(400).json({ error: 'Nieprawidłowy status zamówienia.' });
        }
        const sukces = await pracownikService.updateStatusZamowienia(zamowienieId, status);
        if (!sukces) {
            return res.status(404).json({ error: 'Nie znaleziono zamówienia o podanym ID.' });
        }
        return res.status(200).json({ message: 'Status zamówienia został zaktualizowany.' });
    } catch (error) {
        console.error('Błąd w zmienStatusZamowienia:', error);
        return res.status(500).json({ error: 'Błąd serwera podczas aktualizacji statusu.' });
    }
};

exports.getPobraneStatusy = async (req, res) => {
    try {
        const statusy = await pracownikService.getStatusyZBazy();
        return res.status(200).json(statusy);
    } catch (error) {
        console.error('Błąd w getPobraneStatusy:', error);
        return res.status(500).json({ error: 'Nie udało się pobrać statusów z bazy danych.' });
    }
};

exports.getAllProdukty = async (req, res) => {
    try {
        const produkty = await pracownikService.getAllProdukty();
        return res.status(200).json(produkty);
    } catch (error) {
        console.error('Błąd w getAllProdukty:', error);
        return res.status(500).json({ error: 'Nie udało się pobrać produktów z bazy danych.' });
    }
};

exports.updateStock = async (req, res) => {
    try {
        const produktId = req.params.id;
        const { dostepno } = req.body;
        if (dostepno === undefined || isNaN(dostepno) || parseInt(dostepno) < 0) {
            return res.status(400).json({ error: 'Nieprawidłowa ilość produktu.' });
        }
        const sukces = await pracownikService.updateStockInDb(produktId, parseInt(dostepno));
        if (!sukces) {
            return res.status(404).json({ error: 'Nie znaleziono produktu o podanym ID.' });
        }
        return res.status(200).json({ message: 'Stan magazynowy został pomyślnie zaktualizowany.' });
    } catch (error) {
        console.error('Błąd w updateStock:', error);
        return res.status(500).json({ error: 'Błąd serwera podczas aktualizacji stanu magazynowego.' });
    }
};

exports.updateVisibility = async (req, res) => {
    try {
        const produktId = req.params.id;
        const { dostepny } = req.body;
        if (dostepny !== 0 && dostepny !== 1) {
            return res.status(400).json({ error: 'Nieprawidłowa wartość statusu widoczności (wymagane 0 lub 1).' });
        }
        const sukces = await pracownikService.updateVisibilityInDb(produktId, dostepny);
        if (!sukces) {
            return res.status(404).json({ error: 'Nie znaleziono produktu o podanym ID.' });
        }
        return res.status(200).json({ message: 'Widoczność produktu została zaktualizowana.' });
    } catch (error) {
        console.error('Błąd w updateVisibility:', error);
        return res.status(500).json({ error: 'Błąd serwera podczas aktualizacji widoczności produktu.' });
    }
};

// Pobranie statystyk z parametrem dni
exports.getStatystykiHurtowni = async (req, res) => {
    try {
        const { dni } = req.query; // Pobieramy np. ?dni=7
        const statystyki = await pracownikService.getStatystykiHurtowni(dni);
        return res.status(200).json(statystyki);
    } catch (error) {
        console.error('Błąd w getStatystykiHurtowni:', error);
        return res.status(500).json({ error: 'Błąd serwera podczas pobierania statystyk.' });
    }
};