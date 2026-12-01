const express = require('express');
const pool = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  const sql = `SELECT p.*, (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) AS task_count
               FROM projects p ${isAdmin ? '' : 'WHERE p.owner_id = ?'} ORDER BY p.id DESC`;
  const [rows] = await pool.query(sql, isAdmin ? [] : [req.user.id]);
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM projects WHERE id = ?', [req.params.id]);
  const p = rows[0];
  if (!p) return res.status(404).json({ message: 'Project олдсонгүй' });
  if (req.user.role !== 'admin' && p.owner_id !== req.user.id)
    return res.status(403).json({ message: 'Эрх хүрэлцэхгүй' });
  res.json(p);
});

router.post('/', async (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ message: 'name шаардлагатай' });
  const [r] = await pool.query(
    'INSERT INTO projects (name, description, owner_id) VALUES (?,?,?)',
    [name, description || null, req.user.id]
  );
  const [rows] = await pool.query('SELECT * FROM projects WHERE id = ?', [r.insertId]);
  res.status(201).json(rows[0]);
});

router.put('/:id', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM projects WHERE id = ?', [req.params.id]);
  const p = rows[0];
  if (!p) return res.status(404).json({ message: 'Project олдсонгүй' });
  if (req.user.role !== 'admin' && p.owner_id !== req.user.id)
    return res.status(403).json({ message: 'Эрх хүрэлцэхгүй' });
  const name = req.body.name ?? p.name;
  const description = req.body.description ?? p.description;
  await pool.query('UPDATE projects SET name = ?, description = ? WHERE id = ?', [
    name, description, p.id,
  ]);
  res.json({ ...p, name, description });
});

router.delete('/:id', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM projects WHERE id = ?', [req.params.id]);
  const p = rows[0];
  if (!p) return res.status(404).json({ message: 'Project олдсонгүй' });
  if (req.user.role !== 'admin' && p.owner_id !== req.user.id)
    return res.status(403).json({ message: 'Эрх хүрэлцэхгүй' });
  await pool.query('DELETE FROM projects WHERE id = ?', [p.id]);
  res.json({ message: 'Устгагдлаа' });
});

module.exports = router;
