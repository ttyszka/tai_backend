const profilService = require('../services/profilService'); 

// POBIERANIE PROFILU ZALOGOWANEGO UŻYTKOWNIKA
exports.getProfil = async (req, res) => {
    try {
        const uzytkownikId = req.user.id; 

        const profil = await profilService.getProfileByUserId(uzytkownikId);
        res.json(profil);
    } catch (error) {
        console.error('Błąd podczas pobierania profilu:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera podczas pobierania profilu.' });
    }
};

// AKTUALIZACJA LUB TWORZENIE PROFILU
exports.updateProfil = async (req, res) => {
    try {
        const uzytkownikId = req.user.id;
        const daneProfilu = req.body; 

        const zaktualizowanyProfil = await profilService.updateOrCreateProfile(uzytkownikId, daneProfilu);
        
        res.json({
            message: 'Profil został pomyślnie zaktualizowany!',
            profil: zaktualizowanyProfil
        });
    } catch (error) {
        console.error('Błąd podczas aktualizacji profilu:', error);
        res.status(400).json({ error: error.message || 'Wystąpił błąd podczas zapisywania profilu.' });
    }
};