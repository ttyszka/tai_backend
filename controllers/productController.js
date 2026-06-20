const productService = require('../services/productService');

// Dla klientów (filtrowanie i wyszukiwanie)
exports.getProducts = async (req, res) => {
    try {
        const products = await productService.getProducts(req.query);
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: "Błąd podczas pobierania produktów" });
    }
};

// Dla pracowników (pełna lista)
exports.getWorkerProducts = async (req, res) => {
    try {
        const products = await productService.getAllProductsForWorker();
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: "Błąd podczas pobierania produktów dla panelu pracownika" });
    }
};

// Zmiana dostępności przez pracownika
exports.toggleAvailability = async (req, res) => {
    const { id } = req.params;
    const { dostepny } = req.body; // oczekuje true lub false

    if (dostepny === undefined) {
        return res.status(400).json({ error: "Pole 'dostepny' jest wymagane" });
    }

    try {
        await productService.updateProductAvailability(id, dostepny);
        res.json({ message: "Status dostępności produktu został zaktualizowany" });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getCategories = async (req, res) => {
    try {
        const categories = await productService.getCategories();
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: "Błąd podczas pobierania kategorii" });
    }
};