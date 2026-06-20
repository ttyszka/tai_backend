const workerService = require('../services/workerService');

// Kontroler pobierania użytkowników
exports.getUsersList = async (req, res) => {
    try {
        const users = await workerService.getAllUsers();
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: "Błąd podczas pobierania listy użytkowników." });
    }
};

// Kontroler pobierania statystyk biznesowych
exports.getStats = async (req, res) => {
    try {
        const stats = await workerService.getHurtowniaStats();
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: "Błąd podczas generowania statystyk hurtowni." });
    }
};