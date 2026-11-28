import express from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { getRepo } from '../utils/repo.js';
import { authMiddleware, signToken } from '../middleware/auth.js';
import { seedStarterWorkspace } from '../utils/seedUser.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
});

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

const DEFAULT_PREFERENCES = {
  theme: 'light',
  glassBlur: 20,
  fontScale: 'editorial',
  weekStartsOn: 'monday',
  timeFormat: '12h',
  quietHoursEnabled: true,
  quietStart: '21:30',
  quietEnd: '07:30',
  pomodoro: {
    workDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
    autoStartBreaks: false,
  },
};

router.post('/register', authLimiter, async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const usersRepo = getRepo('users');
    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await usersRepo.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await usersRepo.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      vocation: 'Intentional Creator & Planner',
      timezone: 'Asia/Kolkata',
      mantra: 'Restraint is not the absence of energy, but the mastery of its direction.',
      preferences: DEFAULT_PREFERENCES,
    });

    await seedStarterWorkspace(created._id);
    const token = signToken(created._id);

    return res.status(201).json({
      success: true,
      data: { token, user: sanitizeUser(created) },
      message: 'Account created and workspace initialized.',
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const usersRepo = getRepo('users');
    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await usersRepo.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = signToken(user._id);
    return res.json({
      success: true,
      data: { token, user: sanitizeUser(user) },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/demo', authLimiter, async (req, res, next) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({
      success: false,
      message: 'Demo login is not available in production. Please create a free account.',
    });
  }
  try {
    const usersRepo = getRepo('users');
    const demoEmail = 'sophia@lifeos.editorial';
    let user = await usersRepo.findOne({ email: demoEmail });

    if (!user) {
      const passwordHash = await bcrypt.hash('lifeos-demo-2026', 10);
      user = await usersRepo.create({
        name: 'Sophia Vance',
        email: demoEmail,
        passwordHash,
        vocation: 'Architectural Theorist & Independent Writer',
        timezone: 'Asia/Kolkata',
        mantra: 'Restraint is not the absence of energy, but the mastery of its direction.',
        preferences: DEFAULT_PREFERENCES,
      });
      await seedStarterWorkspace(user._id);
    }

    const token = signToken(user._id, { isDemo: true });
    return res.json({
      success: true,
      data: { token, user: sanitizeUser(user) },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    const usersRepo = getRepo('users');
    const user = await usersRepo.findOne({ _id: req.user.id });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    return res.json({ success: true, data: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', authMiddleware, (req, res) => {
  return res.json({ success: true, message: 'Signed out cleanly.' });
});

export default router;
