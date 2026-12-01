require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Процесс яагаад зогсож байгааг харуулна
process.on('uncaughtException', (e) => console.error('UNCAUGHT:', e));
process.on('unhandledRejection', (e) => console.error('REJECTION:', e));
process.on('exit', (code) => console.log('Process exit code:', code));

const app = express();

// localhost болон 192.168.x.x хаягаас нээсэн frontend хоёуланд ажиллана
const allowedOrigin = (origin, callback) => {
  if (
    !origin ||
    origin === process.env.CLIENT_URL ||
    /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+):3000$/.test(origin)
  ) {
    return callback(null, true);
  }
  callback(new Error('CORS зөвшөөрөгдөөгүй: ' + origin));
};

app.use(cors({ origin: allowedOrigin }));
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

const server = app.listen(PORT, () => {
  console.log(`Backend http://localhost:${PORT} дээр ажиллаж байна`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Порт ${PORT} эзлэгдсэн байна. Өөр програм ашиглаж байна.`);
  } else {
    console.error('Server error:', err);
  }
});