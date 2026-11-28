import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePomodoro } from '../context/PomodoroContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../utils/api';
import { GlassCard, ProgressRing } from '../components/UIPrimitives';

function getTimeGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  return 'Evening';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { startTimer } = usePomodoro();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { refreshTick } = useOutletContext() || {};

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSummary = useCallback(async () => {
    try {
      const res = await apiRequest('/dashboard/summary');
      setSummary(res.data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary, refreshTick]);

  const toggleTaskDone = async (task) => {
    try {
      await apiRequest(`/tasks/${task._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !task.completed }),
      });
      showToast(task.completed ? 'Task reopened.' : 'Objective completed.');
      loadSummary();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleHabitDay = async (habitId, dateKey) => {
    try {
      await apiRequest(`/habits/${habitId}/toggle`, {
        method: 'POST',
        body: JSON.stringify({ dateKey }),
      });
      loadSummary();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="px-margin-mobile md:px-margin py-space-xl max-w-[1440px] mx-auto">
        <div className="h-28 rounded-xl bg-surface-container animate-pulse mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-6">
          <div className="h-36 rounded-xl bg-surface-container animate-pulse" />
          <div className="h-36 rounded-xl bg-surface-container animate-pulse" />
          <div className="h-36 rounded-xl bg-surface-container animate-pulse" />
        </div>
      </div>
    );
  }

  const firstName = (user?.name || 'Friend').split(' ')[0];
  const focusMins = summary?.focusMinutesToday || 0;
  const focusH = Math.floor(focusMins / 60);
  const focusM = focusMins % 60;
  const focusPct = Math.min(100, Math.round((focusMins / 300) * 100));

  const tasksTotal = summary?.tasksSummary?.total || 0;
  const tasksDone = summary?.tasksSummary?.completed || 0;
  const tasksPct = tasksTotal ? Math.round((tasksDone / tasksTotal) * 100) : 0;

  const habitsTotal = summary?.habitsSummary?.total || 0;
  const habitsDone = summary?.habitsSummary?.completedToday || 0;
  const habitsPct = habitsTotal ? Math.round((habitsDone / habitsTotal) * 100) : 0;

  const health = summary?.todayHealth;
  const finance = summary?.financeSnapshot;
  const pinnedNote = summary?.pinnedNote;
  const dayLetters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <div className="px-margin-mobile md:px-margin py-space-xl max-w-[1440px] w-full mx-auto">
      {/* Hero / Intention Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg mb-space-xl">
        <div className="max-w-2xl">
          <div className="flex items-center gap-space-sm mb-space-xs">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm tracking-wider uppercase">
              Autumn Focus • Day {new Date().getDate()}
            </span>
            <span className="text-outline-variant">•</span>
            <span className="font-meta-italic text-meta-italic text-on-surface-variant">Solitary &amp; Deliberate</span>
          </div>
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-primary tracking-tight">
            {getTimeGreeting()}, {firstName}.{' '}
            <span className="italic text-primary/80">Today is for thoughtful creation.</span>
          </h1>
          <p className="font-headline-sm text-headline-sm text-on-surface-variant/90 mt-2 font-light">
            “{user?.mantra || 'Restraint is not the absence of energy, but the mastery of its direction.'}”
          </p>
        </div>

        <div className="flex items-center gap-space-sm flex-shrink-0">
          <button
            type="button"
            onClick={() => navigate('/notes')}
            className="group flex items-center gap-2 px-space-md py-2.5 rounded-xl glass-panel text-primary hover:bg-surface-container transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">stylus_note</span>
            <span className="font-label-md text-label-md">Reflect</span>
          </button>
          <button
            type="button"
            onClick={() => {
              startTimer(summary?.tasksSummary?.topTasks?.[0] || null);
              navigate('/daily-planner');
            }}
            className="flex items-center gap-2 px-space-lg py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-container transition-all shadow-md"
          >
            <span className="material-symbols-outlined text-[18px]">play_arrow</span>
            <span className="font-label-md text-label-md">Start Deep Session</span>
          </button>
        </div>
      </header>

      {/* Key Metrics Ribbon */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-space-xl">
        <GlassCard className="p-space-lg">
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                Cognitive Output
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="font-headline-lg text-headline-lg text-primary tracking-tight">
                  {focusH}h {focusM}m
                </span>
                <span className="font-meta-italic text-meta-italic text-on-surface-variant">/ 5h target</span>
              </div>
            </div>
            <ProgressRing value={focusPct} size={50} strokeWidth={4}>
              <span className="font-label-sm text-label-sm text-primary font-bold">{focusPct}%</span>
            </ProgressRing>
          </div>
          <div className="mt-4 pt-3 flex items-center justify-between">
            <span className="font-body-sm text-body-sm text-on-surface-variant">Single-task discipline</span>
            <span className="font-label-sm text-label-sm text-primary flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Flow Active
            </span>
          </div>
        </GlassCard>

        <GlassCard className="p-space-lg cursor-pointer hover:shadow-md" onClick={() => navigate('/tasks')}>
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Daily Objectives
                </span>
                {summary?.tasksSummary?.highPriority > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-error-container text-tertiary-container font-label-sm text-label-sm font-semibold">
                    {summary.tasksSummary.highPriority} High Priority
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="font-headline-lg text-headline-lg text-primary tracking-tight">{tasksDone}</span>
                <span className="font-headline-md text-headline-md text-on-surface-variant/70">/ {tasksTotal} done</span>
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-surface-container text-primary">
              <span className="material-symbols-outlined text-[24px]">task_alt</span>
            </div>
          </div>
          <div className="mt-4 pt-3">
            <div className="w-full bg-surface-container rounded-full h-1.5 overflow-hidden">
              <div className="bg-primary h-full rounded-full transition-all" style={{ width: `${tasksPct}%` }} />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-space-lg cursor-pointer hover:shadow-md" onClick={() => navigate('/habits')}>
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                Equanimity Index
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="font-headline-lg text-headline-lg text-primary tracking-tight">{habitsPct}%</span>
                <span className="font-meta-italic text-meta-italic text-primary">
                  {habitsDone} / {habitsTotal} rituals
                </span>
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-secondary-container text-on-secondary-container">
              <span className="material-symbols-outlined text-[24px]">air</span>
            </div>
          </div>
          <div className="mt-4 pt-3 flex items-center justify-between">
            <span className="font-body-sm text-body-sm text-on-surface-variant">Daily habit consistency</span>
            <span className="font-label-sm text-label-sm text-primary bg-primary-fixed px-2 py-0.5 rounded">
              {habitsPct >= 70 ? 'Optimal' : 'Building'}
            </span>
          </div>
        </GlassCard>
      </section>

      {/* Main Bento Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left 7 Cols */}
        <div className="lg:col-span-7 flex flex-col gap-space-xl">
          {/* Focus Horizon */}
          <GlassCard className="p-space-lg">
            <div className="flex items-center justify-between mb-space-lg">
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-primary text-[22px]">center_focus_strong</span>
                <h2 className="font-headline-md text-headline-md text-primary">Focus Horizon</h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/tasks')}
                className="font-meta-italic text-meta-italic text-on-surface-variant hover:text-primary"
              >
                All Objectives →
              </button>
            </div>

            <div className="flex flex-col gap-space-md">
              {(summary?.tasksSummary?.topTasks || []).length === 0 ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant py-4 text-center">
                  All priority objectives complete. Enjoy your calm space.
                </p>
              ) : (
                summary.tasksSummary.topTasks.map((task) => (
                  <article
                    key={task._id}
                    className="relative flex items-center justify-between gap-3 p-space-md rounded-xl bg-surface-container-low hover:bg-surface-container transition-all group"
                  >
                    {task.priority === 'high' && (
                      <span className="absolute left-0 top-3 bottom-3 w-1 bg-tertiary-container rounded-r" />
                    )}
                    <div className={`flex items-center gap-space-md min-w-0 ${task.priority === 'high' ? 'pl-2' : ''}`}>
                      <button
                        type="button"
                        onClick={() => toggleTaskDone(task)}
                        aria-label="Mark task done"
                        className="w-6 h-6 rounded-md bg-surface-container-lowest border border-outline-variant/60 flex items-center justify-center text-primary hover:bg-primary hover:text-on-primary transition-all flex-shrink-0"
                      >
                        <span className="material-symbols-outlined text-[16px] opacity-0 group-hover:opacity-100">
                          check
                        </span>
                      </button>
                      <div className="flex flex-col min-w-0">
                        <span className="font-body-md text-body-md font-semibold text-primary truncate">
                          {task.title}
                        </span>
                        {task.description && (
                          <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                            {task.description}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label-sm text-label-sm ${
                          task.priority === 'high'
                            ? 'bg-error-container text-tertiary-container font-semibold'
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        {task.priority === 'high' ? 'High Priority' : task.category || 'Focus'}
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant px-2 py-0.5 bg-surface-container-lowest rounded hidden sm:inline">
                        {task.dueLabel || task.dueDate || 'Today'}
                      </span>
                    </div>
                  </article>
                ))
              )}
            </div>
          </GlassCard>

          {/* Rhythm & Blocks */}
          <GlassCard className="p-space-lg">
            <div className="flex items-center justify-between mb-space-lg">
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-primary text-[22px]">nest_clock_farsight_analog</span>
                <h2 className="font-headline-md text-headline-md text-primary">Rhythm &amp; Blocks</h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/daily-planner')}
                className="font-label-sm text-label-sm text-primary font-medium bg-primary-fixed px-2.5 py-0.5 rounded-full"
              >
                Open Planner
              </button>
            </div>

            <div className="relative pl-6 space-y-5 before:content-[''] before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1.5px] before:bg-outline-variant/50">
              {(summary?.upcomingEvents || []).length === 0 ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant">No upcoming blocks scheduled.</p>
              ) : (
                summary.upcomingEvents.map((ev) => (
                  <div key={ev._id} className="relative">
                    <span
                      className={`absolute -left-[22px] top-1.5 w-3 h-3 rounded-full ring-4 ring-surface-container-lowest ${
                        ev.completed
                          ? 'bg-primary'
                          : ev.type === 'deadline'
                          ? 'bg-tertiary-container'
                          : 'bg-secondary'
                      }`}
                    />
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <span className="font-headline-sm text-headline-sm text-primary">{ev.title}</span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        {ev.startTime} – {ev.endTime} {ev.completed ? '• Completed' : ''}
                      </span>
                    </div>
                    {ev.description && (
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{ev.description}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </GlassCard>

          {/* Second Brain / Pinboard */}
          <GlassCard className="p-space-lg bg-surface-container/70">
            <div className="flex items-center justify-between mb-space-md">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">menu_book</span>
                Second Brain / Pinboard
              </span>
              <span className="font-meta-italic text-meta-italic text-on-surface-variant">
                {pinnedNote?.collection || 'Daily Reflections'}
              </span>
            </div>
            <div className="relative">
              <span className="font-headline-lg text-headline-lg text-primary/20 absolute -top-3 -left-1 select-none">
                “
              </span>
              <p className="font-headline-sm text-headline-sm text-primary italic leading-relaxed pl-4 line-clamp-3">
                {pinnedNote
                  ? `${pinnedNote.title} — ${pinnedNote.content}`
                  : 'True craft arrives when you begin cutting away the elements you were most eager to show off.'}
              </p>
            </div>
            <div className="mt-4 pt-3 flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                {(pinnedNote?.tags || ['#Stillness']).slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => navigate('/notes')}
                className="text-primary hover:text-primary-container font-label-sm text-label-sm flex items-center gap-1"
              >
                <span>View Notebook</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </button>
            </div>
          </GlassCard>
        </div>

        {/* Right 5 Cols */}
        <div className="lg:col-span-5 flex flex-col gap-space-xl">
          {/* Mindful Rituals */}
          <GlassCard className="p-space-lg">
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">spa</span>
                <h2 className="font-headline-md text-headline-md text-primary">Mindful Rituals</h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/habits')}
                className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary"
              >
                Full Matrix →
              </button>
            </div>

            <div className="space-y-3">
              {(summary?.habitsSummary?.habits || []).map((habit) => {
                const doneCount = (habit.last7 || []).filter((d) => d.status === 'completed').length;
                return (
                  <div
                    key={habit._id}
                    className="p-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-body-md text-body-md font-semibold text-primary truncate">
                        {habit.title}
                      </span>
                      <span className="font-label-sm text-label-sm text-primary font-bold">{doneCount}/7 days</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        {(habit.last7 || []).map((day, idx) => {
                          const letter = dayLetters[new Date(`${day.dateKey}T12:00:00`).getDay() === 0 ? 6 : new Date(`${day.dateKey}T12:00:00`).getDay() - 1] || dayLetters[idx % 7];
                          const isDone = day.status === 'completed';
                          const isPartial = day.status === 'partial';
                          return (
                            <button
                              key={day.dateKey}
                              type="button"
                              onClick={() => toggleHabitDay(habit._id, day.dateKey)}
                              title={`Toggle ${day.dateKey}`}
                              className={`w-6 h-6 rounded-md flex items-center justify-center font-label-sm text-label-sm transition-transform hover:scale-105 ${
                                isDone
                                  ? 'bg-primary text-on-primary'
                                  : isPartial
                                  ? 'bg-secondary-container text-on-secondary-container'
                                  : 'bg-surface-container-high text-on-surface-variant/60'
                              }`}
                            >
                              {letter}
                            </button>
                          );
                        })}
                      </div>
                      <span className="font-meta-italic text-meta-italic text-on-surface-variant text-xs">
                        {doneCount === 7 ? 'Flawless' : 'Active'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>

          {/* Somatic Rest */}
          <GlassCard className="p-space-lg cursor-pointer hover:shadow-md" onClick={() => navigate('/health')}>
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">bedtime</span>
                <h2 className="font-headline-md text-headline-md text-primary">Somatic Rest</h2>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-primary font-label-sm text-label-sm">
                {health?.sleepQuality || 92}% Quality
              </span>
            </div>
            <div className="flex items-baseline justify-between mb-3">
              <div>
                <span className="font-display-lg text-display-lg text-primary">
                  {Math.floor(health?.sleepHours || 8)}h {Math.round(((health?.sleepHours || 8.2) % 1) * 60)}m
                </span>
                <p className="font-body-sm text-body-sm text-on-surface-variant">Restorative slumber recorded</p>
              </div>
              <div className="text-right">
                <span className="font-label-sm text-label-sm text-on-surface-variant">HRV / RHR</span>
                <p className="font-headline-sm text-headline-sm text-primary">
                  {health?.hrvMs || 78}ms / {health?.restingHr || 48}bpm
                </p>
              </div>
            </div>
            <div className="w-full flex h-3 rounded-full overflow-hidden gap-0.5 bg-surface-container">
              <div className="bg-primary h-full" style={{ width: '28%' }} />
              <div className="bg-primary-container h-full" style={{ width: '35%' }} />
              <div className="bg-secondary-container h-full" style={{ width: '25%' }} />
              <div className="bg-surface-container-highest h-full" style={{ width: '12%' }} />
            </div>
          </GlassCard>

          {/* Intentional Reserve */}
          <GlassCard className="p-space-lg cursor-pointer hover:shadow-md" onClick={() => navigate('/finance')}>
            <div className="flex items-center justify-between mb-space-md">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">account_balance</span>
                <h2 className="font-headline-md text-headline-md text-primary">Intentional Reserve</h2>
              </div>
              <span className="font-meta-italic text-meta-italic text-on-surface-variant">Monthly Allocation</span>
            </div>
            <div className="flex items-baseline justify-between mb-2">
              <span className="font-headline-lg text-headline-lg text-primary">
                ${(finance?.totalSpent || 0).toLocaleString()}
              </span>
              <span className="font-meta-italic text-meta-italic text-on-surface-variant">
                Cap: ${(finance?.budgetCap || 5000).toLocaleString()}
              </span>
            </div>
            <div className="relative w-full bg-surface-container rounded-full h-3 mb-3">
              <div
                className="bg-primary h-full rounded-full transition-all"
                style={{ width: `${finance?.utilizationPct || 0}%` }}
              />
            </div>
            <div className="flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant">
              <span>{finance?.utilizationPct || 0}% of envelopes utilized</span>
              <span className="font-label-sm text-label-sm text-primary font-semibold">
                ${(finance?.remaining || 0).toLocaleString()} buffer
              </span>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
