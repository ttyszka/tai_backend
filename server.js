const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./config/db');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const workerRoutes = require('./routes/workerRoutes');
const cartRoutes = require('./routes/cartRoutes');
const profilRoutes = require('./routes/profilRoutes');
const pracownikRoutes = require('./routes/pracownikRoutes');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
    origin: 'http://localhost:5173', // Dokładny adres Twojego Reacta
    credentials: true                // Zezwól na przesyłanie ciasteczek
}));
app.use(express.json()); // Pozwala Expressowi czytać format JSON w żądaniach
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.get('/api/auth/test-me', (req, res) => {
    res.json({ message: "Główny serwer działa i widzi tę ścieżkę!" });
});

app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/worker', workerRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/profil', profilRoutes);
app.use('/api/pracownik', pracownikRoutes);

// Prosty testowy endpoint
app.get('/', (req, res) => {
    res.send('Backend aplikacji TAI działa!');
});
app.get('/api/pracownik/test-pracownika', (req, res) => {
    res.json({ message: "Serwer widzi prefiks pracownika!" });
});

// Testowe połączenie z bazą przy starcie
app.get('/test-db', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT NOW() AS aktualny_czas');
        res.json({ message: "Połączenie z bazą danych tai_db działa!", time: rows[0].aktualny_czas });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Błąd połączenia z bazą danych" });
    }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`Serwer działa na porcie ${PORT}`);
});