// backend/services/pracownikService.js
const db = require('../config/db'); 

const pracownikService = {
    getKlienciZProfilami: async () => {
        const query = `
            SELECT 
                u.id, 
                u.email, 
                p.nazwa_firmy, 
                p.nip, 
                p.imie, 
                p.telefon, 
                p.mail
            FROM uzytkownicy u
            LEFT JOIN profil_uzytkownik p ON u.id = p.uzytkownik_id
            WHERE u.rola = 'klient'
            ORDER BY u.id DESC
        `;

        const [rows] = await db.execute(query);
        return rows; 
    },

    getZamowieniaKlienta: async (klientId) => {
        const query = `
            SELECT 
                id, 
                status, 
                data_zlozenia, 
                razem
            FROM zamowienia
            WHERE uzytkownik_id = ?
            ORDER BY data_zlozenia DESC
        `;

        const [rows] = await db.execute(query, [klientId]);
        return rows;
    },

    updateStatusZamowienia: async (zamowienieId, nowyStatus) => {
        const query = `
            UPDATE zamowienia 
            SET status = ? 
            WHERE id = ?
        `;
        const [result] = await db.execute(query, [nowyStatus, zamowienieId]);
        return result.affectedRows > 0;
    },

    getStatusyZBazy: async () => {
        const query = `
            SELECT COLUMN_TYPE 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME = 'zamowienia' AND COLUMN_NAME = 'status'
        `;
        const [rows] = await db.execute(query);
        
        if (rows.length === 0) return [];

        const enumString = rows[0].COLUMN_TYPE;
        const statusy = enumString
            .match(/enum\((.*)\)/)[1]
            .replace(/'/g, "")
            .split(",");

        return statusy;
    },

    getAllProdukty: async () => {
        const query = `
            SELECT 
                id, 
                nazwa, 
                opis, 
                cena, 
                dostepny, 
                kategoria, 
                jednostka, 
                foto, 
                dostepno 
            FROM produkty 
            ORDER BY id DESC
        `;

        const [rows] = await db.execute(query);
        return rows;
    },

    updateStockInDb: async (id, dostepno) => {
        const query = `
            UPDATE produkty 
            SET dostepno = ? 
            WHERE id = ?
        `;
        const [result] = await db.execute(query, [dostepno, id]);
        return result.affectedRows > 0;
    },

    updateVisibilityInDb: async (id, dostepny) => {
        const query = `
            UPDATE produkty 
            SET dostepny = ? 
            WHERE id = ?
        `;
        const [result] = await db.execute(query, [dostepny, id]);
        return result.affectedRows > 0;
    },

// metoda statystyk
getStatystykiHurtowni: async (dni) => {
        const liczbaDni = parseInt(dni) || 7;

        // 1. Obrót tylko dzisiejszy
        const queryObrotDzisiaj = `
            SELECT IFNULL(SUM(razem), 0) AS dzisiejszyObrot 
            FROM zamowienia 
            WHERE DATE(data_zlozenia) = CURDATE() AND status != 'anulowane'
        `;

        //Sumuje wartość wszystkich zamówień (razem) z ostatnich X dni
        const querySumaOkres = `
            SELECT IFNULL(SUM(razem), 0) AS sumaOkres 
            FROM zamowienia 
            WHERE data_zlozenia >= DATE_SUB(NOW(), INTERVAL ? DAY) AND status != 'anulowane'
        `;
// 2. Liczba aktywnych zamówień (status 'nowe' lub 'w realizacji')
        const queryAktywne = `
            SELECT COUNT(*) AS aktywneZamowienia 
            FROM zamowienia 
            WHERE status IN ('nowe', 'w realizacji')
        `;
// 3. Liczba nowych klientów zarejestrowanych w ostatnich X dniach
        const queryKlienci = `
            SELECT COUNT(*) AS nowiKlienci 
            FROM uzytkownicy 
            WHERE rola = 'klient' 
            AND data_rejestracji >= DATE_SUB(NOW(), INTERVAL ? DAY)
        `;

        // Logika wykresu obrotu (pozostaje bez zmian)
        let queryWykresObrot;
        let paramObrot;
// Jeśli liczba dni to 1, grupujemy po godzinach, w przeciwnym razie po dniach  
        if (liczbaDni === 1) {
            queryWykresObrot = `
                SELECT DATE_FORMAT(data_zlozenia, '%H:00') AS data, SUM(razem) AS suma
                FROM zamowienia
                WHERE data_zlozenia >= DATE_SUB(NOW(), INTERVAL 1 DAY) AND status != 'anulowane'
                GROUP BY HOUR(data_zlozenia) ORDER BY data_zlozenia ASC
            `;
            paramObrot = [];
        } else {
            queryWykresObrot = `
                SELECT DATE_FORMAT(data_zlozenia, '%Y-%m-%d') AS data, SUM(razem) AS suma
                FROM zamowienia
                WHERE data_zlozenia >= DATE_SUB(CURDATE(), INTERVAL ? DAY) AND status != 'anulowane'
                GROUP BY data
                ORDER BY data ASC
            `;
            paramObrot = [liczbaDni - 1];
        }
// Logika wykresu top 5 produktów i klientów (dodane nowe zapytania)    
        const queryWykresProdukty = `
            SELECT p.nazwa AS name, SUM(pz.ilosc) AS value
            FROM pozycje_zamowienia pz
            JOIN produkty p ON pz.produkt_id = p.id
            JOIN zamowienia z ON pz.zamowienie_id = z.id
            WHERE z.data_zlozenia >= DATE_SUB(NOW(), INTERVAL ? DAY) AND z.status != 'anulowane'
            GROUP BY p.id ORDER BY value DESC LIMIT 5
        `;
// Dla klientów łączymy z tabelą uzytkownicy i profil_uzytkownik, aby wyświetlić nazwę firmy lub email
        const queryWykresKlienci = `
            SELECT IFNULL(pu.nazwa_firmy, u.email) AS nazwa, SUM(z.razem) AS suma
            FROM zamowienia z
            JOIN uzytkownicy u ON z.uzytkownik_id = u.id
            LEFT JOIN profil_uzytkownik pu ON u.id = pu.uzytkownik_id
            WHERE z.data_zlozenia >= DATE_SUB(NOW(), INTERVAL ? DAY) AND z.status != 'anulowane'
            GROUP BY z.uzytkownik_id ORDER BY suma DESC LIMIT 5
        `;
        
        // Wykonanie zapytań
        const [[resObrot]] = await db.execute(queryObrotDzisiaj);
        const [[resSumaOkres]] = await db.execute(querySumaOkres, [liczbaDni]); // Wykonanie nowego zapytania
        const [[resAktywne]] = await db.execute(queryAktywne);
        const [[resKlienci]] = await db.execute(queryKlienci, [liczbaDni]);
        
        const [resWykresObrot] = await db.execute(queryWykresObrot, paramObrot);
        const [resWykresProdukty] = await db.execute(queryWykresProdukty, [liczbaDni]);
        const [resWykresKlienci] = await db.execute(queryWykresKlienci, [liczbaDni]);

        return {
            dzisiejszyObrot: Number(resObrot.dzisiejszyObrot),
            sumaOkres: Number(resSumaOkres.sumaOkres), // Przekazanie sumy do frontendu
            aktywneZamowienia: resAktywne.aktywneZamowienia,
            nowiKlienci: resKlienci.nowiKlienci,
            wykresObrot: resWykresObrot,
            wykresProdukty: resWykresProdukty,
            wykresKlienci: resWykresKlienci
        };
    }
};

module.exports = pracownikService;