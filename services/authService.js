const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const registerUser = async (email, haslo) => {
    const [existingUser] = await db.query('SELECT * FROM uzytkownicy WHERE email = ?', [email]);
    if (existingUser.length > 0) {
        throw new Error("Użytkownik o takim adresie email już istnieje");
    }

    const salt = await bcrypt.genSalt(10);
    const hashedHaslo = await bcrypt.hash(haslo, salt);
    const userRola = 'klient';

    await db.query(
        'INSERT INTO uzytkownicy (email, haslo, rola) VALUES (?, ?, ?)',
        [email, hashedHaslo, userRola]
    );
    return { success: true };
};

const loginUser = async (email, haslo) => {
    const [users] = await db.query('SELECT * FROM uzytkownicy WHERE email = ?', [email]);
    if (users.length === 0) throw new Error("Nieprawidłowy email lub hasło");

    const user = users[0];
    const isMatch = await bcrypt.compare(haslo, user.haslo);
    if (!isMatch) throw new Error("Nieprawidłowy email lub hasło");

    // Generujemy token, który kontroler potem wsadzi do ciasteczka
    const token = jwt.sign(
        { id: user.id, rola: user.rola },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );

    return {
        token,
        user: { id: user.id, email: user.email, rola: user.rola }
    };
};

module.exports = { registerUser, loginUser };