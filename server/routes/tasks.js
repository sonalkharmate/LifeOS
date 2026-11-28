import express from 'express';
import { getRepo, generateId } from '../utils/repo.js';
import { authMiddleware } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { demoGuard } from '../middleware/demoGuard.js';

const router = express.Router();
router.use(authMiddleware);
router.use(demoGuard);
router.param('id', validateObjectId);

router.get('/', async (req, res, next) => {
  try {
    const tasks = await getRepo('tasks').find({ userId: req.user.id });
    const { search = '', status = 'all', priority = 'all', column = 'all' } = req.query;
    const q = String(search).trim().toLowerCase();

    const filtered = tasks.filter((t) => {
      if (status === 'pending' && t.completed) return false;
      if (status === 'completed' && !t.completed) return false;
      if (priority !== 'all' && t.priority !== priority) return false;
      if (column !== 'all' && t.energyColumn !== column) return false;
      if (q) {
        const hay = `${t.title} ${t.description || ''} ${t.category || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return res.json({ success: true, data: filtered });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, description, priority, energyColumn, category, durationMinutes, dueDate, dueLabel, marginNotes, subtasks } = req.body;
    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: 'Task title is required.' });
    }

    const created = await getRepo('tasks').create({
      userId: req.user.id,
      title: String(title).trim().slice(0, 200),
      description: String(description || ''),
      priority: ['low', 'medium', 'high'].includes(priority) ? priority : 'medium',
      energyColumn: ['deep_work', 'admin', 'wellbeing'].includes(energyColumn) ? energyColumn : 'deep_work',
      category: String(category || 'Strategy'),
      durationMinutes: Number(durationMinutes) || 45,
      dueDate: dueDate || new Date().toISOString().slice(0, 10),
      dueLabel: dueLabel || (dueDate ? dueDate : 'Today'),
      completed: false,
      completedAt: null,
      marginNotes: String(marginNotes || ''),
      subtasks: Array.isArray(subtasks)
        ? subtasks.map((s) => ({ id: s.id || generateId(), title: String(s.title), completed: Boolean(s.completed), meta: String(s.meta || '') }))
        : [],
    });

    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const repo = getRepo('tasks');
    const existing = await repo.findOne({ _id: req.params.id, userId: req.user.id });
    if (!existing) return res.status(404).json({ success: false, message: 'Task not found.' });

    const updates = {};
    for (const key of ['title', 'description', 'priority', 'energyColumn', 'category', 'dueDate', 'dueLabel', 'marginNotes']) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    if (req.body.durationMinutes !== undefined) updates.durationMinutes = Number(req.body.durationMinutes) || 30;
    if (Array.isArray(req.body.subtasks)) {
      updates.subtasks = req.body.subtasks.map((s) => ({
        id: s.id || generateId(),
        title: String(s.title),
        completed: Boolean(s.completed),
        meta: String(s.meta || ''),
      }));
    }
    if (req.body.completed !== undefined) {
      updates.completed = Boolean(req.body.completed);
      updates.completedAt = updates.completed ? new Date().toISOString() : null;
    }

    const updated = await repo.updateOne({ _id: req.params.id, userId: req.user.id }, updates);
    return res.json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await getRepo('tasks').deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!deleted) return res.status(404).json({ success: false, message: 'Task not found.' });
    return res.json({ success: true, message: 'Task deleted.' });
  } catch (err) {
    return next(err);
  }
});

export default router;
