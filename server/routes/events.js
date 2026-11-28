import express from 'express';
import { getRepo } from '../utils/repo.js';
import { authMiddleware } from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validateObjectId.js';
import { demoGuard } from '../middleware/demoGuard.js';

const router = express.Router();
router.use(authMiddleware);
router.use(demoGuard);
router.param('id', validateObjectId);

router.get('/', async (req, res, next) => {
  try {
    const { start, end, dateKey } = req.query;
    const events = await getRepo('events').find({ userId: req.user.id }, { dateKey: 1 });
    const filtered = events
      .filter((ev) => {
        if (dateKey && ev.dateKey !== dateKey) return false;
        if (start && ev.dateKey < start) return false;
        if (end && ev.dateKey > end) return false;
        return true;
      })
      .sort((a, b) => `${a.dateKey} ${a.startTime}`.localeCompare(`${b.dateKey} ${b.startTime}`));

    return res.json({ success: true, data: filtered });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, description, dateKey, startTime, endTime, allDay, type, blockType } = req.body;
    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: 'Event title is required.' });
    }
    const created = await getRepo('events').create({
      userId: req.user.id,
      title: String(title).trim().slice(0, 200),
      description: String(description || ''),
      dateKey: dateKey || new Date().toISOString().slice(0, 10),
      startTime: startTime || '09:00',
      endTime: endTime || '10:00',
      allDay: Boolean(allDay),
      type: ['event', 'deadline', 'important'].includes(type) ? type : 'event',
      blockType: ['deep_focus', 'restorative', 'hard_stop', 'sync'].includes(blockType) ? blockType : 'deep_focus',
      completed: false,
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const repo = getRepo('events');
    const existing = await repo.findOne({ _id: req.params.id, userId: req.user.id });
    if (!existing) return res.status(404).json({ success: false, message: 'Event not found.' });

    const updates = {};
    for (const key of ['title', 'description', 'dateKey', 'startTime', 'endTime', 'allDay', 'type', 'blockType', 'completed']) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const updated = await repo.updateOne({ _id: req.params.id, userId: req.user.id }, updates);
    return res.json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await getRepo('events').deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!deleted) return res.status(404).json({ success: false, message: 'Event not found.' });
    return res.json({ success: true, message: 'Event deleted.' });
  } catch (err) {
    return next(err);
  }
});

export default router;
