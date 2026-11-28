import express from 'express';
import bcrypt from 'bcryptjs';
import { getRepo } from '../utils/repo.js';
import { authMiddleware } from '../middleware/auth.js';
import { seedStarterWorkspace } from '../utils/seedUser.js';

const router = express.Router();
router.use(authMiddleware);

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

router.patch('/profile', async (req, res, next) => {
  try {
    const usersRepo = getRepo('users');
    const user = await usersRepo.findOne({ _id: req.user.id });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const updates = {};
    if (req.body.name !== undefined) updates.name = String(req.body.name).trim();
    if (req.body.vocation !== undefined) updates.vocation = String(req.body.vocation).trim();
    if (req.body.timezone !== undefined) updates.timezone = String(req.body.timezone).trim();
    if (req.body.mantra !== undefined) updates.mantra = String(req.body.mantra).trim();

    if (req.body.newPassword) {
      if (!req.body.currentPassword) {
        return res.status(400).json({ success: false, message: 'Current password is required to set a new password.' });
      }
      const matches = await bcrypt.compare(req.body.currentPassword, user.passwordHash);
      if (!matches) {
        return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
      }
      if (String(req.body.newPassword).length < 6) {
        return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
      }
      updates.passwordHash = await bcrypt.hash(req.body.newPassword, 10);
    }

    const updated = await usersRepo.updateOne({ _id: req.user.id }, updates);
    return res.json({ success: true, data: sanitizeUser(updated), message: 'Profile updated.' });
  } catch (err) {
    return next(err);
  }
});

router.patch('/preferences', async (req, res, next) => {
  try {
    const usersRepo = getRepo('users');
    const user = await usersRepo.findOne({ _id: req.user.id });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const cur = user.preferences || {};
    const nextPom = {
      ...(cur.pomodoro || {}),
      ...(req.body.pomodoro || {}),
    };

    const nextPrefs = {
      ...cur,
      ...(req.body.theme !== undefined ? { theme: req.body.theme } : {}),
      ...(req.body.glassBlur !== undefined ? { glassBlur: Number(req.body.glassBlur) } : {}),
      ...(req.body.fontScale !== undefined ? { fontScale: req.body.fontScale } : {}),
      ...(req.body.weekStartsOn !== undefined ? { weekStartsOn: req.body.weekStartsOn } : {}),
      ...(req.body.timeFormat !== undefined ? { timeFormat: req.body.timeFormat } : {}),
      ...(req.body.quietHoursEnabled !== undefined ? { quietHoursEnabled: Boolean(req.body.quietHoursEnabled) } : {}),
      ...(req.body.quietStart !== undefined ? { quietStart: req.body.quietStart } : {}),
      ...(req.body.quietEnd !== undefined ? { quietEnd: req.body.quietEnd } : {}),
      pomodoro: nextPom,
    };

    const updated = await usersRepo.updateOne({ _id: req.user.id }, { preferences: nextPrefs });
    return res.json({ success: true, data: sanitizeUser(updated), message: 'Preferences saved.' });
  } catch (err) {
    return next(err);
  }
});

router.get('/export', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const cols = ['tasks', 'habits', 'habitLogs', 'goals', 'transactions', 'envelopes', 'notes', 'events', 'focusSessions', 'healthLogs'];
    const dump = { exportedAt: new Date().toISOString() };
    for (const c of cols) {
      dump[c] = await getRepo(c).find({ userId });
    }
    return res.json({ success: true, data: dump });
  } catch (err) {
    return next(err);
  }
});

router.post('/reset', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const cols = ['tasks', 'habits', 'habitLogs', 'goals', 'transactions', 'envelopes', 'notes', 'events', 'focusSessions', 'healthLogs'];
    for (const c of cols) {
      await getRepo(c).deleteMany({ userId });
    }
    if (req.body.reseed) {
      await seedStarterWorkspace(userId);
    }
    return res.json({ success: true, message: 'Workspace reset successfully.' });
  } catch (err) {
    return next(err);
  }
});

export default router;
