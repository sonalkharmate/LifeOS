import express from 'express';
import { getRepo } from '../utils/repo.js';
import { authMiddleware } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { demoGuard } from '../middleware/demoGuard.js';

const router = express.Router();
router.use(authMiddleware);
router.use(demoGuard);
router.param('id', validateObjectId);

function isoOffset(daysOffset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().slice(0, 10);
}

function computeHabitStats(habitId, logs) {
  const completedKeys = new Set(
    logs.filter((l) => String(l.habitId) === String(habitId) && (l.status === 'completed' || !l.status)).map((l) => l.dateKey)
  );

  let currentStreak = 0;
  let offset = completedKeys.has(isoOffset(0)) ? 0 : -1;
  while (completedKeys.has(isoOffset(offset))) {
    currentStreak++;
    offset--;
  }

  // Best streak across sorted dates
  const sortedDates = [...completedKeys].sort();
  let bestStreak = 0;
  let run = 0;
  let prev = null;
  for (const key of sortedDates) {
    if (prev) {
      const diff = Math.round((new Date(key) - new Date(prev)) / 86400000);
      run = diff === 1 ? run + 1 : 1;
    } else {
      run = 1;
    }
    if (run > bestStreak) bestStreak = run;
    prev = key;
  }

  const last7 = [];
  for (let i = -6; i <= 0; i++) {
    const dateKey = isoOffset(i);
    const log = logs.find((l) => String(l.habitId) === String(habitId) && l.dateKey === dateKey);
    last7.push({ dateKey, status: log ? log.status || 'completed' : 'none' });
  }

  let completed30 = 0;
  for (let i = -29; i <= 0; i++) {
    if (completedKeys.has(isoOffset(i))) completed30++;
  }

  return {
    completedToday: completedKeys.has(isoOffset(0)),
    currentStreak,
    bestStreak: Math.max(bestStreak, currentStreak),
    last7,
    monthlyRate: Math.round((completed30 / 30) * 100),
  };
}

router.get('/', async (req, res, next) => {
  try {
    const habits = await getRepo('habits').find({ userId: req.user.id }, { createdAt: 1 });
    const logs = await getRepo('habitLogs').find({ userId: req.user.id });

    const enriched = habits.map((h) => ({
      ...h,
      ...computeHabitStats(h._id, logs),
    }));

    return res.json({ success: true, data: enriched });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, description, category, icon, targetDaysPerWeek } = req.body;
    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: 'Habit title is required.' });
    }
    const created = await getRepo('habits').create({
      userId: req.user.id,
      title: String(title).trim().slice(0, 160),
      description: String(description || ''),
      category: category || 'Morning Cadence',
      icon: icon || 'self_improvement',
      targetDaysPerWeek: Number(targetDaysPerWeek) || 7,
      isArchived: false,
    });
    const stats = computeHabitStats(created._id, []);
    return res.status(201).json({ success: true, data: { ...created, ...stats } });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const repo = getRepo('habits');
    const existing = await repo.findOne({ _id: req.params.id, userId: req.user.id });
    if (!existing) return res.status(404).json({ success: false, message: 'Habit not found.' });

    const updates = {};
    for (const key of ['title', 'description', 'category', 'icon', 'isArchived']) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    if (req.body.targetDaysPerWeek !== undefined) updates.targetDaysPerWeek = Number(req.body.targetDaysPerWeek) || 7;

    const updated = await repo.updateOne({ _id: req.params.id, userId: req.user.id }, updates);
    const logs = await getRepo('habitLogs').find({ userId: req.user.id, habitId: req.params.id });
    return res.json({ success: true, data: { ...updated, ...computeHabitStats(updated._id, logs) } });
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/toggle', async (req, res, next) => {
  try {
    const habit = await getRepo('habits').findOne({ _id: req.params.id, userId: req.user.id });
    if (!habit) return res.status(404).json({ success: false, message: 'Habit not found.' });

    const dateKey = req.body.dateKey || isoOffset(0);
    const requestedStatus = req.body.status; // optional explicit 'completed' | 'partial' | 'missed' | 'none'
    const logsRepo = getRepo('habitLogs');
    const existing = await logsRepo.findOne({ userId: req.user.id, habitId: habit._id, dateKey });

    if (requestedStatus === 'none') {
      if (existing) await logsRepo.deleteOne({ _id: existing._id, userId: req.user.id });
    } else if (requestedStatus) {
      if (existing) {
        await logsRepo.updateOne({ _id: existing._id, userId: req.user.id }, { status: requestedStatus, completedAt: new Date().toISOString() });
      } else {
        await logsRepo.create({ userId: req.user.id, habitId: habit._id, dateKey, status: requestedStatus, completedAt: new Date().toISOString() });
      }
    } else if (existing) {
      await logsRepo.deleteOne({ _id: existing._id, userId: req.user.id });
    } else {
      await logsRepo.create({ userId: req.user.id, habitId: habit._id, dateKey, status: 'completed', completedAt: new Date().toISOString() });
    }

    const logs = await logsRepo.find({ userId: req.user.id, habitId: habit._id });
    return res.json({ success: true, data: { ...habit, ...computeHabitStats(habit._id, logs) } });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await getRepo('habits').deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!deleted) return res.status(404).json({ success: false, message: 'Habit not found.' });
    await getRepo('habitLogs').deleteMany({ habitId: req.params.id, userId: req.user.id });
    return res.json({ success: true, message: 'Habit deleted.' });
  } catch (err) {
    return next(err);
  }
});

export default router;
