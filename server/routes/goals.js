import express from 'express';
import { getRepo, generateId } from '../utils/repo.js';
import { authMiddleware } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { demoGuard } from '../middleware/demoGuard.js';

const router = express.Router();
router.use(authMiddleware);
router.use(demoGuard);
router.param('id', validateObjectId);

function calcProgress(milestones, explicitProgress) {
  if (Array.isArray(milestones) && milestones.length > 0) {
    const done = milestones.filter((m) => m.completed).length;
    return Math.round((done / milestones.length) * 100);
  }
  return Number(explicitProgress) || 0;
}

router.get('/', async (req, res, next) => {
  try {
    const goals = await getRepo('goals').find({ userId: req.user.id });
    return res.json({ success: true, data: goals });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, description, category, tierLabel, deadline, isUrgent, linkedRoutines, milestones, keyResults, progress } = req.body;
    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: 'Goal title is required.' });
    }
    const cleanMilestones = Array.isArray(milestones)
      ? milestones.map((m) => ({ id: m.id || generateId(), title: String(m.title), completed: Boolean(m.completed), badge: String(m.badge || '') }))
      : [];

    const created = await getRepo('goals').create({
      userId: req.user.id,
      title: String(title).trim().slice(0, 200),
      description: String(description || ''),
      category: category || 'Annual Horizons',
      tierLabel: tierLabel || 'Tier 1 Focus',
      deadline: deadline || '',
      isUrgent: Boolean(isUrgent),
      linkedRoutines: Array.isArray(linkedRoutines) ? linkedRoutines : [],
      milestones: cleanMilestones,
      keyResults: Array.isArray(keyResults) ? keyResults : [],
      progress: calcProgress(cleanMilestones, progress),
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const repo = getRepo('goals');
    const existing = await repo.findOne({ _id: req.params.id, userId: req.user.id });
    if (!existing) return res.status(404).json({ success: false, message: 'Goal not found.' });

    const updates = {};
    for (const key of ['title', 'description', 'category', 'tierLabel', 'deadline', 'isUrgent', 'linkedRoutines', 'keyResults']) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    if (Array.isArray(req.body.milestones)) {
      updates.milestones = req.body.milestones.map((m) => ({
        id: m.id || generateId(),
        title: String(m.title),
        completed: Boolean(m.completed),
        badge: String(m.badge || ''),
      }));
      updates.progress = calcProgress(updates.milestones, req.body.progress ?? existing.progress);
    } else if (req.body.progress !== undefined) {
      updates.progress = Math.max(0, Math.min(100, Number(req.body.progress) || 0));
    }

    const updated = await repo.updateOne({ _id: req.params.id, userId: req.user.id }, updates);
    return res.json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await getRepo('goals').deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!deleted) return res.status(404).json({ success: false, message: 'Goal not found.' });
    return res.json({ success: true, message: 'Goal deleted.' });
  } catch (err) {
    return next(err);
  }
});

export default router;
