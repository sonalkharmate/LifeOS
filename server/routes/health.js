import express from 'express';
import { getRepo, generateId } from '../utils/repo.js';
import { authMiddleware } from '../middleware/auth.js';
import { demoGuard } from '../middleware/demoGuard.js';

const router = express.Router();
router.use(authMiddleware);
router.use(demoGuard);

router.get('/', async (req, res, next) => {
  try {
    const logs = await getRepo('healthLogs').find({ userId: req.user.id }, { dateKey: -1 });
    return res.json({ success: true, data: logs });
  } catch (err) {
    return next(err);
  }
});

router.post('/log', async (req, res, next) => {
  try {
    const dateKey = req.body.dateKey || new Date().toISOString().slice(0, 10);
    const repo = getRepo('healthLogs');
    const existing = await repo.findOne({ userId: req.user.id, dateKey });

    const fields = {};
    for (const numKey of ['sleepHours', 'sleepQuality', 'deepSleepHours', 'remSleepHours', 'hydrationLiters', 'hydrationTarget', 'steps', 'hrvMs', 'restingHr', 'energyScore']) {
      if (req.body[numKey] !== undefined) fields[numKey] = Number(req.body[numKey]);
    }
    if (Array.isArray(req.body.anchors)) {
      fields.anchors = req.body.anchors.map((a) => ({
        id: a.id || generateId(),
        title: String(a.title),
        timeLabel: String(a.timeLabel || ''),
        completed: Boolean(a.completed),
      }));
    }
    if (req.body.newWorkout) {
      const w = req.body.newWorkout;
      const currentWorkouts = existing?.workouts || [];
      fields.workouts = [
        ...currentWorkouts,
        {
          id: generateId(),
          title: String(w.title || 'Movement Session'),
          category: String(w.category || 'Strength'),
          durationMinutes: Number(w.durationMinutes) || 45,
          rpe: Number(w.rpe) || 7,
          notes: String(w.notes || ''),
        },
      ];
    }

    if (existing) {
      const updated = await repo.updateOne({ _id: existing._id, userId: req.user.id }, fields);
      return res.json({ success: true, data: updated });
    }

    const created = await repo.create({
      userId: req.user.id,
      dateKey,
      sleepHours: 8,
      sleepQuality: 90,
      deepSleepHours: 2.0,
      remSleepHours: 1.7,
      hydrationLiters: 2.0,
      hydrationTarget: 3.2,
      steps: 8000,
      hrvMs: 75,
      restingHr: 50,
      energyScore: 8,
      anchors: [],
      workouts: [],
      ...fields,
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
});

export default router;
