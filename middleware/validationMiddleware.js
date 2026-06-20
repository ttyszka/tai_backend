// Wspólne sprawdzenie obecności pól
const checkPresence = (email, haslo, res) => {
    if (!email || !haslo) {
        res.status(400).json({ error: "Email i hasło są wymagane." });
        return false;
    }
    return true;
};

// 1. Walidacja TYLKO dla logowania (sprawdza tylko czy podano dane)
const validateLogin = (req, res, next) => {
    const { email, haslo } = req.body;
    if (!checkPresence(email, haslo, res)) return;
    next();
};

// 2. Pełna walidacja dla rejestracji (format e-maila i siła hasła)
const validateRegister = (req, res, next) => {
    const { email, haslo } = req.body;
    
    if (!checkPresence(email, haslo, res)) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "Podany adres e-mail ma nieprawidłowy format." });
    }

    if (haslo.length < 6) {
        return res.status(400).json({ error: "Hasło musi mieć co najmniej 6 znaków." });
    }

    next();
};

module.exports = { validateRegister, validateLogin };