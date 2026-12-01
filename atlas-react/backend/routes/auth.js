const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

const sign = (u) =>
  jwt.sign({ id: u.id, email: u.email, role: u.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: 'name, email, password шаардлагатай' });
    if (password.length < 6)
      return res.status(400).json({ message: 'Нууц үг хамгийн багадаа 6 тэмдэгт' });

    const [exists] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (exists.length) return res.status(409).json({ message: 'Email бүртгэлтэй байна' });

    // Анхны хэрэглэгч автоматаар admin болно
    const [[{ cnt }]] = await pool.query('SELECT COUNT(*) AS cnt FROM users');
    const role = cnt === 0 ? 'admin' : 'user';

    const hash = await bcrypt.hash(password, 10);
    const [r] = await pool.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?,?,?,?)',
      [name, email, hash, role]
    );
    const user = { id: r.insertId, name, email, role };
    res.status(201).json({ token: sign(user), user });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Серверийн алдаа' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'email, password шаардлагатай' });

    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const u = rows[0];
    if (!u || !(await bcrypt.compare(password, u.password_hash)))
      return res.status(401).json({ message: 'Email эсвэл нууц үг буруу' });

    const user = { id: u.id, name: u.name, email: u.email, role: u.role };
    res.json({ token: sign(user), user });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Серверийн алдаа' });
  }
});

router.get('/me', authenticate, async (req, res) => {
  const [rows] = await pool.query(
    'SELECT id, name, email, role FROM users WHERE id = ?',
    [req.user.id]
  );
  if (!rows.length) return res.status(404).json({ message: 'Хэрэглэгч олдсонгүй' });
  res.json(rows[0]);
});

module.exports = router;
