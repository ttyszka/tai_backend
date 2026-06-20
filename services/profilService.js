const db  = require('../config/db');

const getProfileByUserId = async (uzytkownikId) => {
    const [rows] = await db.query('SELECT * FROM profil_uzytkownik wHERE uzytkownik_id = ?', [uzytkownikId]);
    if (rows.length > 0) {
        return rows[0];
    }
    return {
        uzytkownik_id: uzytkownikId,
        nazwa_firmy: null,
        nip: null,
        regon: null,
        ulica: null,
        kod: null,
        miasto: null,
        imie: null,
        telefon: null,
        mail: null 
    };
};

const updateOrCreateProfile = async (uzytkownikId, daneProfilu) => {
    const { 
        nazwa_firmy, nip, regon, 
        ulica, kod, miasto, 
        imie, telefon, mail 
    } = daneProfilu;

    const [existing] = await db.query('SELECT * FROM profil_uzytkownik WHERE uzytkownik_id = ?', [uzytkownikId]);
    if (existing.length > 0) {
        await db.query(`
            UPDATE profil_uzytkownik 
            SET nazwa_firmy = ?, nip = ?, regon = ?, 
                ulica = ?, kod = ?, miasto = ?, 
                imie = ?, telefon = ?, mail = ?
            WHERE uzytkownik_id = ?
        `, [
            nazwa_firmy || null, nip || null, regon || null,
            ulica || null, kod || null, miasto || null,
            imie || null, telefon || null, mail || null,
            uzytkownikId
        ]);
    } else {
        // Jeśli nie istnieje -> Tworzymy INSERT
        await db.query(`
            INSERT INTO profil_uzytkownik 
            (uzytkownik_id, nazwa_firmy, nip, regon, ulica, kod, miasto, imie, telefon, mail)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            uzytkownikId,
            nazwa_firmy || null, nip || null, regon || null,
            ulica || null, kod || null, miasto || null,
            imie || null, telefon || null, mail || null
        ]);
    }

    // Po zapisie zwracamy świeże dane profilu
    return await getProfileByUserId(uzytkownikId);

};

module.exports = {
    getProfileByUserId,
    updateOrCreateProfile
};