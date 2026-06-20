const db = require('../config/db');

// 1. Pobieranie listy wszystkich kont (bez haseł!)
const getAllUsers = async () => {
    const [rows] = await db.query(
        'SELECT id, email, rola, data_rejestracji FROM uzytkownicy ORDER BY data_rejestracji DESC'
    );
    return rows;
};

// 2. Pobieranie statystyk hurtowni
const getHurtowniaStats = async () => {
    // Liczba wszystkich zamówień i łączny obrót finansowy
    const [orderStats] = await db.query(
        'SELECT COUNT(id) AS liczba_zamowien, IFNULL(SUM(razem), 0) AS laczny_obrot FROM zamowienia WHERE status != "anulowane"'
    );

    // Łączna liczba sprzedanych skrzynek/kartonów owoców
    const [productStats] = await db.query(
        'SELECT IFNULL(SUM(ilosc), 0) AS sprzedane_owoce_lacznie FROM pozycje_zamowienia p JOIN zamowienia z ON p.zamowienie_id = z.id WHERE z.status != "anulowane"'
    );

    return {
        liczbaZamowien: orderStats[0].liczba_zamowien,
        lacznyObrot: parseFloat(orderStats[0].laczny_obrot).toFixed(2),
        sprzedaneOwoceLacznie: parseInt(productStats[0].sprzedane_owoce_lacznie, 10)
    };
};

module.exports = {
    getAllUsers,
    getHurtowniaStats
};