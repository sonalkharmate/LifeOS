import express from 'express';
import { getRepo } from '../utils/repo.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
router.use(authMiddleware);

router.get('/', async (req, res, next) => {
  try {
    const sessions = await getRepo('focusSessions').find({ userId: req.user.id }, { completedAt: -1 });
    return res.json({ success: true, data: sessions });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { sessionType, durationMinutes, taskId, taskTitle } = req.body;
    const duration = Number(durationMinutes);
    if (!duration || duration < 1) {
      return res.status(400).json({ success: false, message: 'Valid durationMinutes is required.' });
    }
    const created = await getRepo('focusSessions').create({
      userId: req.user.id,
      sessionType: ['work', 'short_break', 'long_break'].includes(sessionType) ? sessionType : 'work',
      durationMinutes: duration,
      taskId: taskId || null,
      taskTitle: String(taskTitle || ''),
      completedAt: new Date().toISOString(),
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
});

export default router;
