const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    // Pobieramy token z ciasteczek dzięki cookie-parser
    const token = req.cookies.token; 

    if (!token) {
        return res.status(403).json({ error: "Brak autoryzacji. Zaloguj się." });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Zapisujemy id i rolę w żądaniu
        next();
    } catch (error) {
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax'
        });
        return res.status(401).json({ error: "Nieprawidłowy lub wygasły token." });
    }
};

const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.rola)) {
            return res.status(403).json({ error: "Brak uprawnień do wykonania tej akcji." });
        }
        next();
    };
};

module.exports = { verifyToken, authorizeRoles };