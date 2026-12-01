require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/tasks', require('./routes/tasks'));

app.use((req, res) => res.status(404).json({ message: 'Endpoint олдсонгүй' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Серверийн алдаа' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend http://localhost:${PORT} дээр ажиллаж байна`));
