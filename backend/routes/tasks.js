const express = require('express');
const pool = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

const STATUS = ['todo', 'in_progress', 'done'];
const PRIORITY = ['low', 'medium', 'high'];

// Admin бүгдийг, энгийн хэрэглэгч зөвхөн өөрийн (үүсгэсэн/оноогдсон) task-ийг харна
function scope(user) {
  return user.role === 'admin'
    ? { sql: '1=1', params: [] }
    : { sql: '(t.created_by = ? OR t.assignee_id = ?)', params: [user.id, user.id] };
}

// GET /api/tasks?q=&status=&priority=&project_id=
router.get('/', async (req, res) => {
  const { q, status, priority, project_id } = req.query;
  const s = scope(req.user);
  const where = [s.sql];
  const params = [...s.params];

  if (q) { where.push('(t.title LIKE ? OR t.description LIKE ?)'); params.push(`%${q}%`, `%${q}%`); }
  if (status) { where.push('t.status = ?'); params.push(status); }
  if (priority) { where.push('t.priority = ?'); params.push(priority); }
  if (project_id) { where.push('t.project_id = ?'); params.push(project_id); }

  const [rows] = await pool.query(
    `SELECT t.*, p.name AS project_name, u.name AS assignee_name
     FROM tasks t
     LEFT JOIN projects p ON p.id = t.project_id
     LEFT JOIN users u ON u.id = t.assignee_id
     WHERE ${where.join(' AND ')} ORDER BY t.id DESC`,
    params
  );
  res.json(rows);
});

// GET /api/tasks/stats/summary  (Dashboard)
router.get('/stats/summary', async (req, res) => {
  const s = scope(req.user);
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total,
            SUM(t.status = 'todo') AS todo,
            SUM(t.status = 'in_progress') AS in_progress,
            SUM(t.status = 'done') AS done,
            SUM(t.due_date < CURDATE() AND t.status <> 'done') AS overdue
     FROM tasks t WHERE ${s.sql}`,
    s.params
  );
  const r = rows[0];
  res.json({
    total: Number(r.total) || 0,
    todo: Number(r.todo) || 0,
    in_progress: Number(r.in_progress) || 0,
    done: Number(r.done) || 0,
    overdue: Number(r.overdue) || 0,
  });
});

async function findAccessible(req) {
  const [rows] = await pool.query('SELECT t.* FROM tasks t WHERE t.id = ?', [req.params.id]);
  const t = rows[0];
  if (!t) return { error: [404, 'Task олдсонгүй'] };
  const ok = req.user.role === 'admin' || t.created_by === req.user.id || t.assignee_id === req.user.id;
  if (!ok) return { error: [403, 'Эрх хүрэлцэхгүй'] };
  return { task: t };
}

router.get('/:id', async (req, res) => {
  const { task, error } = await findAccessible(req);
  if (error) return res.status(error[0]).json({ message: error[1] });
  res.json(task);
});

router.post('/', async (req, res) => {
  const { title, description, status = 'todo', priority = 'medium', due_date, project_id, assignee_id } = req.body;
  if (!title) return res.status(400).json({ message: 'title шаардлагатай' });
  if (!STATUS.includes(status)) return res.status(400).json({ message: 'status буруу' });
  if (!PRIORITY.includes(priority)) return res.status(400).json({ message: 'priority буруу' });

  const [r] = await pool.query(
    `INSERT INTO tasks (title, description, status, priority, due_date, project_id, assignee_id, created_by)
     VALUES (?,?,?,?,?,?,?,?)`,
    [title, description || null, status, priority, due_date || null, project_id || null,
     assignee_id || req.user.id, req.user.id]
  );
  const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [r.insertId]);
  res.status(201).json(rows[0]);
});

router.put('/:id', async (req, res) => {
  const { task, error } = await findAccessible(req);
  if (error) return res.status(error[0]).json({ message: error[1] });

  if (req.body.status && !STATUS.includes(req.body.status))
    return res.status(400).json({ message: 'status буруу' });
  if (req.body.priority && !PRIORITY.includes(req.body.priority))
    return res.status(400).json({ message: 'priority буруу' });

  const fields = ['title', 'description', 'status', 'priority', 'due_date', 'project_id', 'assignee_id'];
  const sets = [];
  const params = [];
  for (const f of fields) {
    if (req.body[f] !== undefined) { sets.push(`${f} = ?`); params.push(req.body[f] === '' ? null : req.body[f]); }
  }
  if (!sets.length) return res.status(400).json({ message: 'Өөрчлөх талбар алга' });

  await pool.query(`UPDATE tasks SET ${sets.join(', ')} WHERE id = ?`, [...params, task.id]);
  const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [task.id]);
  res.json(rows[0]);
});

router.delete('/:id', async (req, res) => {
  const { task, error } = await findAccessible(req);
  if (error) return res.status(error[0]).json({ message: error[1] });
  if (req.user.role !== 'admin' && task.created_by !== req.user.id)
    return res.status(403).json({ message: 'Зөвхөн үүсгэсэн хүн эсвэл admin устгана' });
  await pool.query('DELETE FROM tasks WHERE id = ?', [task.id]);
  res.json({ message: 'Устгагдлаа' });
});

module.exports = router;
