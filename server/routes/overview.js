import express from 'express';
import { getRepo } from '../utils/repo.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
router.use(authMiddleware);

function isoOffset(daysOffset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().slice(0, 10);
}

router.get('/dashboard/summary', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const today = isoOffset(0);

    const [tasks, habits, habitLogs, events, notes, focusSessions, healthLogs, transactions, envelopes] = await Promise.all([
      getRepo('tasks').find({ userId }),
      getRepo('habits').find({ userId }),
      getRepo('habitLogs').find({ userId }),
      getRepo('events').find({ userId }),
      getRepo('notes').find({ userId }),
      getRepo('focusSessions').find({ userId }),
      getRepo('healthLogs').find({ userId }, { dateKey: -1 }),
      getRepo('transactions').find({ userId }),
      getRepo('envelopes').find({ userId }),
    ]);

    const completedTasks = tasks.filter((t) => t.completed).length;
    const highPriorityCount = tasks.filter((t) => !t.completed && t.priority === 'high').length;
    const topTasks = tasks
      .filter((t) => !t.completed)
      .sort((a, b) => {
        const rank = { high: 0, medium: 1, low: 2 };
        return (rank[a.priority] ?? 1) - (rank[b.priority] ?? 1);
      })
      .slice(0, 4);

    const todaySessions = focusSessions.filter((s) => s.sessionType === 'work' && String(s.completedAt).slice(0, 10) === today);
    const focusMinutesToday = todaySessions.reduce((acc, s) => acc + Number(s.durationMinutes || 0), 0);

    const habitsCompletedToday = habitLogs.filter((l) => l.dateKey === today && l.status === 'completed').length;
    const todayEvents = events
      .filter((e) => e.dateKey >= today)
      .sort((a, b) => `${a.dateKey} ${a.startTime}`.localeCompare(`${b.dateKey} ${b.startTime}`))
      .slice(0, 5);

    const pinnedNote = notes.find((n) => n.isPinned) || notes[0] || null;
    const todayHealth = healthLogs.find((h) => h.dateKey === today) || healthLogs[0] || null;

    const totalBudgetCap = envelopes.reduce((a, e) => a + Number(e.limit || 0), 0) || 5000;
    const totalSpent = envelopes.reduce((a, e) => a + Number(e.spent || 0), 0);
    const totalIncome = transactions.filter((t) => t.type === 'income').reduce((a, t) => a + Number(t.amount || 0), 0);

    return res.json({
      success: true,
      data: {
        today,
        focusMinutesToday,
        tasksSummary: {
          total: tasks.length,
          completed: completedTasks,
          highPriority: highPriorityCount,
          topTasks,
        },
        habitsSummary: {
          total: habits.length,
          completedToday: habitsCompletedToday,
          habits: habits.slice(0, 4).map((h) => ({
            ...h,
            last7: Array.from({ length: 7 }, (_, i) => {
              const dk = isoOffset(i - 6);
              const log = habitLogs.find((l) => String(l.habitId) === String(h._id) && l.dateKey === dk);
              return { dateKey: dk, status: log ? log.status || 'completed' : 'none' };
            }),
          })),
        },
        upcomingEvents: todayEvents,
        pinnedNote,
        todayHealth,
        financeSnapshot: {
          monthlyInflow: totalIncome,
          totalSpent,
          budgetCap: totalBudgetCap,
          remaining: Math.max(0, totalBudgetCap - totalSpent),
          utilizationPct: Math.min(100, Math.round((totalSpent / totalBudgetCap) * 100)),
        },
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/analytics/overview', async (req, res, next) => {
  try {
    const userId = req.user.id;
    const days = req.query.range === '30d' ? 30 : 7;

    const [tasks, habits, habitLogs, focusSessions, goals, healthLogs] = await Promise.all([
      getRepo('tasks').find({ userId }),
      getRepo('habits').find({ userId }),
      getRepo('habitLogs').find({ userId }),
      getRepo('focusSessions').find({ userId }),
      getRepo('goals').find({ userId }),
      getRepo('healthLogs').find({ userId }),
    ]);

    const series = [];
    for (let i = -(days - 1); i <= 0; i++) {
      const dateKey = isoOffset(i);
      const tasksCompleted = tasks.filter((t) => t.completed && String(t.completedAt || '').slice(0, 10) === dateKey).length;
      const habitsCompleted = habitLogs.filter((l) => l.dateKey === dateKey && l.status === 'completed').length;
      const focusMinutes = focusSessions
        .filter((s) => s.sessionType === 'work' && String(s.completedAt || '').slice(0, 10) === dateKey)
        .reduce((acc, s) => acc + Number(s.durationMinutes || 0), 0);
      const health = healthLogs.find((h) => h.dateKey === dateKey);

      series.push({
        date: dateKey,
        label: new Date(`${dateKey}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
        tasksCompleted,
        habitsCompleted,
        focusMinutes,
        sleepHours: health?.sleepHours || 7.8,
        energyScore: health?.energyScore || 8,
      });
    }

    const totalFocusMinutes = focusSessions.filter((s) => s.sessionType === 'work').reduce((acc, s) => acc + Number(s.durationMinutes || 0), 0);
    const completedTasksCount = tasks.filter((t) => t.completed).length;
    const avgGoalProgress = goals.length ? Math.round(goals.reduce((a, g) => a + Number(g.progress || 0), 0) / goals.length) : 0;

    return res.json({
      success: true,
      data: {
        range: days === 30 ? '30d' : '7d',
        totals: {
          totalFocusMinutes,
          totalFocusHours: Number((totalFocusMinutes / 60).toFixed(1)),
          completedTasks: completedTasksCount,
          totalTasks: tasks.length,
          activeHabits: habits.length,
          avgGoalProgress,
        },
        series,
      },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
