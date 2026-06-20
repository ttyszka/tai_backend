const authService = require('../services/authService');
const db = require('../config/db');

exports.register = async (req, res) => {
    const { email, haslo, rola } = req.body;
    

    try {
        await authService.registerUser(email, haslo, rola);
        res.status(201).json({ message: "Użytkownik zarejestrowany pomyślnie" });
    } catch (error) {
        // Jeśli serwis rzuci błąd np. "Email jest już zajęty" -> 400 Bad Request
        res.status(400).json({ error: error.message });
    }
};

exports.login = async (req, res) => {
    const { email, haslo } = req.body;
    // USUNIĘTO: Ręczną walidację

    try {
        const data = await authService.loginUser(email, haslo);

        // Ustawianie bezpiecznego ciasteczka sesyjnego
        res.cookie('token', data.token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000 // 1 dzień
        });

        res.json({ 
            message: "Zalogowano pomyślnie", 
            user: data.user 
        });
    } catch (error) {
        // Kontrola typu błędu: jeśli to błąd uwierzytelniania, dajemy 401. Jeśli błąd bazy danych -> 500
        const statusCode = error.message.includes('hasło') || error.message.includes('istnieje') ? 401 : 500;
        res.status(statusCode).json({ error: error.message });
    }
};

exports.logout = async (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
    });
    res.json({ message: "Wylogowano pomyślnie" });
};

exports.getMe = async (req, res) => {
    try {
        // req.user został wstrzyknięty wcześniej przez middleware verifyToken
        // Robimy szybkie zapytanie do bazy, aby upewnić się, że użytkownik wciąż istnieje
        const [users] = await db.query('SELECT id, email, rola FROM uzytkownicy WHERE id = ?', [req.user.id]);
        
        if (users.length === 0) {
            // Jeśli użytkownik został usunięty z bazy, czyścimy też jego ciasteczko
            res.clearCookie('token', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' });
            return res.status(401).json({ error: "Użytkownik nie istnieje." });
        }

        res.json({ user: users[0] });
    } catch (error) {
        res.status(500).json({ error: "Błąd serwera podczas weryfikacji sesji." });
    }
};