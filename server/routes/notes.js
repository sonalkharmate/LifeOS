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
    const notes = await getRepo('notes').find({ userId: req.user.id }, { updatedAt: -1 });
    const { search = '', collection = 'all', tag = '' } = req.query;
    const q = String(search).trim().toLowerCase();

    const filtered = notes
      .filter((n) => {
        if (collection !== 'all' && n.collection !== collection) return false;
        if (tag && !(n.tags || []).includes(tag)) return false;
        if (q) {
          const hay = `${n.title} ${n.content || ''} ${(n.tags || []).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));

    return res.json({ success: true, data: filtered });
  } catch (err) {
    return next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, content, collection, tags, mood, location, isPinned } = req.body;
    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: 'Note title is required.' });
    }
    const created = await getRepo('notes').create({
      userId: req.user.id,
      title: String(title).trim().slice(0, 240),
      content: String(content || ''),
      collection: String(collection || 'Daily Reflections'),
      tags: Array.isArray(tags) ? tags : [],
      mood: String(mood || 'Contemplative & Focused'),
      location: String(location || 'Quiet Study'),
      isPinned: Boolean(isPinned),
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const repo = getRepo('notes');
    const existing = await repo.findOne({ _id: req.params.id, userId: req.user.id });
    if (!existing) return res.status(404).json({ success: false, message: 'Note not found.' });

    const updates = {};
    for (const key of ['title', 'content', 'collection', 'tags', 'mood', 'location', 'isPinned']) {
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
    const deleted = await getRepo('notes').deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!deleted) return res.status(404).json({ success: false, message: 'Note not found.' });
    return res.json({ success: true, message: 'Note deleted.' });
  } catch (err) {
    return next(err);
  }
});

export default router;
