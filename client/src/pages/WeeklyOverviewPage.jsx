import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { GlassCard } from '../components/UIPrimitives';

export default function WeeklyOverviewPage() {
  const { showToast } = useToast();
  const { refreshTick } = useOutletContext() || {};
  const [analytics, setAnalytics] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadWeekly = useCallback(async () => {
    try {
      const [aRes, tRes, hRes] = await Promise.all([
        apiRequest('/analytics/overview?range=7d'),
        apiRequest('/tasks'),
        apiRequest('/habits'),
      ]);
      setAnalytics(aRes.data);
      setTasks(tRes.data || []);
      setHabits(hRes.data || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadWeekly();
  }, [loadWeekly, refreshTick]);

  const series = analytics?.series || [];
  const totals = analytics?.totals || { totalFocusHours: 0, completedTasks: 0, totalTasks: 0, activeHabits: 0 };

  const totalHabitSlots = habits.length * 7;
  const doneHabitSlots = habits.reduce(
    (acc, h) => acc + (h.last7 || []).filter((d) => d.status === 'completed').length,
    0
  );
  const habitPct = totalHabitSlots > 0 ? Math.round((doneHabitSlots / totalHabitSlots) * 100) : 0;

  const avgEnergy = series.length
    ? (series.reduce((a, s) => a + Number(s.energyScore || 8), 0) / series.length).toFixed(1)
    : '8.5';

  const completedTasks = tasks.filter((t) => t.completed);
  const pendingHigh = tasks.filter((t) => !t.completed && t.priority === 'high');

  const exportFolio = () => {
    const content = [
      `# LifeOS Weekly Productivity & Rhythm Audit`,
      `Generated: ${new Date().toLocaleDateString()}`,
      ``,
      `- Deep Work Volume: ${totals.totalFocusHours} hours`,
      `- Habit Cadence: ${habitPct}% (${doneHabitSlots}/${totalHabitSlots})`,
      `- Deliverables Closed: ${completedTasks.length}`,
      `- Cognitive Vitality: ${avgEnergy} / 10`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifeos-weekly-audit-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Weekly folio exported.');
  };

  return (
    <div className="max-w-[1440px] w-full mx-auto px-margin-mobile md:px-gutter-lg py-space-xl flex flex-col gap-space-xl">
      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-label-sm text-label-sm text-secondary tracking-widest uppercase bg-secondary-container/50 px-2.5 py-0.5 rounded-full">
              Retrospective Synthesis • 7-Day Window
            </span>
          </div>
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-primary tracking-tight">
            Weekly Productivity &amp; Rhythm Audit
          </h1>
          <p className="font-meta-italic text-meta-italic text-on-surface-variant text-base mt-1">
            A disciplined balance between cognitive velocity, task closure, and intentional stillness.
          </p>
        </div>
        <button
          type="button"
          onClick={exportFolio}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg font-label-md text-label-md text-primary bg-surface-container-low hover:bg-surface-container-high transition-all shadow-sm self-start lg:self-auto"
        >
          <span className="material-symbols-outlined text-[18px]">download_for_offline</span>
          <span>Export Weekly Folio</span>
        </button>
      </header>

      {/* Top KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
        <GlassCard className="p-space-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
              Deep Work Volume
            </span>
            <span className="font-label-sm text-label-sm text-primary bg-primary-fixed/60 px-2 py-0.5 rounded-full font-semibold">
              Logged
            </span>
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <span className="font-display-lg text-display-lg text-primary">{totals.totalFocusHours}</span>
            <span className="font-meta-italic text-meta-italic text-on-surface-variant">hours</span>
          </div>
          <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full"
              style={{ width: `${Math.min(100, Math.round((totals.totalFocusHours / 25) * 100))}%` }}
            />
          </div>
        </GlassCard>

        <GlassCard className="p-space-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
              Habit Cadence
            </span>
            <span className="font-label-sm text-label-sm text-on-secondary-container bg-secondary-container px-2 py-0.5 rounded-full font-semibold">
              {doneHabitSlots} / {totalHabitSlots}
            </span>
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <span className="font-display-lg text-display-lg text-primary">{habitPct}%</span>
            <span className="font-meta-italic text-meta-italic text-on-surface-variant">adherence</span>
          </div>
          <div className="flex items-center gap-1">
            {series.map((s) => (
              <div
                key={s.date}
                title={`${s.label}: ${s.habitsCompleted} habits`}
                className={`h-2 flex-1 rounded-sm ${s.habitsCompleted > 0 ? 'bg-primary' : 'bg-surface-container-high'}`}
              />
            ))}
          </div>
        </GlassCard>

        <GlassCard className="p-space-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
              Deliverables Closed
            </span>
            <span className="material-symbols-outlined text-primary text-[20px]">task_alt</span>
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <span className="font-display-lg text-display-lg text-primary">{completedTasks.length}</span>
            <span className="font-meta-italic text-meta-italic text-on-surface-variant">
              of {totals.totalTasks} tasks
            </span>
          </div>
          <span className="font-label-sm text-label-sm text-primary">Consistent execution</span>
        </GlassCard>

        <GlassCard className="p-space-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
              Cognitive Vitality
            </span>
            <span className="font-label-sm text-label-sm text-primary font-medium">Optimal</span>
          </div>
          <div className="my-3 flex items-baseline gap-2">
            <span className="font-display-lg text-display-lg text-primary">{avgEnergy}</span>
            <span className="font-meta-italic text-meta-italic text-on-surface-variant">/ 10 index</span>
          </div>
          <span className="font-body-sm text-body-sm text-on-surface-variant">7-day somatic average</span>
        </GlassCard>
      </section>

      {/* Main Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        <section className="lg:col-span-8 flex flex-col gap-gutter">
          {/* Daily Activity Chart */}
          <GlassCard className="p-space-lg flex flex-col gap-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-primary">
                  7-Day Productivity &amp; Focus Cadence
                </h2>
                <p className="font-meta-italic text-meta-italic text-on-surface-variant">
                  Daily completed habits, tasks, and focus minutes
                </p>
              </div>
              <div className="flex items-center gap-4 font-label-sm text-label-sm text-on-surface-variant">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-primary" /> Focus Mins
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-secondary-container" /> Habits Done
                </span>
              </div>
            </div>

            {loading ? (
              <div className="h-56 rounded-lg bg-surface-container animate-pulse" />
            ) : (
              <div className="h-56 bg-surface-container-low rounded-xl p-4 flex items-end justify-between gap-2">
                {series.map((day) => {
                  const focusBarH = Math.max(8, Math.min(100, Math.round((day.focusMinutes / 180) * 100)));
                  const habitBarH = Math.max(8, Math.min(100, Math.round((day.habitsCompleted / Math.max(1, habits.length)) * 100)));
                  return (
                    <div key={day.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <div className="w-full flex items-end justify-center gap-1.5 h-40">
                        <div
                          title={`${day.focusMinutes}m focus`}
                          className="w-4 sm:w-6 bg-primary rounded-t-md transition-all"
                          style={{ height: `${focusBarH}%` }}
                        />
                        <div
                          title={`${day.habitsCompleted} habits`}
                          className="w-4 sm:w-6 bg-secondary-container rounded-t-md transition-all"
                          style={{ height: `${habitBarH}%` }}
                        />
                      </div>
                      <span className="font-label-sm text-label-sm text-on-surface-variant text-center">
                        {day.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </GlassCard>

          {/* Breakthroughs & Friction */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
            <GlassCard className="p-space-lg flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-headline-sm text-headline-sm text-primary">Completed Deliverables</span>
                <span className="material-symbols-outlined text-primary text-[18px]">stars</span>
              </div>
              {completedTasks.length === 0 ? (
                <p className="font-body-sm text-body-sm text-on-surface-variant">Complete tasks to see breakthroughs here.</p>
              ) : (
                <ul className="flex flex-col gap-2 font-body-sm text-body-sm text-on-surface">
                  {completedTasks.slice(0, 4).map((t) => (
                    <li key={t._id} className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-primary text-[18px] mt-0.5">check</span>
                      <span>
                        <strong className="text-primary">{t.title}</strong>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </GlassCard>

            <GlassCard className="p-space-lg relative overflow-hidden flex flex-col gap-3">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-tertiary-container" />
              <div className="flex items-center justify-between pl-2">
                <span className="font-headline-sm text-headline-sm text-primary">Friction &amp; Priority Queue</span>
                <span className="w-2 h-2 rounded-full bg-tertiary-container animate-pulse" />
              </div>
              <div className="pl-2 flex flex-col gap-2 font-body-sm text-body-sm">
                {pendingHigh.length === 0 ? (
                  <p className="text-on-surface-variant">Zero critical blockers pending.</p>
                ) : (
                  pendingHigh.slice(0, 3).map((t) => (
                    <div key={t._id} className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-tertiary-container text-[18px] mt-0.5">
                        priority_high
                      </span>
                      <span className="text-primary font-medium">{t.title}</span>
                    </div>
                  ))
                )}
              </div>
            </GlassCard>
          </div>
        </section>

        {/* Right 4 Cols: Focus Allocation */}
        <aside className="lg:col-span-4 flex flex-col gap-gutter">
          <GlassCard className="p-space-lg flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline-sm text-headline-sm text-primary">Focus Allocation</h2>
              <span className="font-label-sm text-label-sm text-on-surface-variant">Distribution</span>
            </div>

            <div className="flex items-center justify-center py-4">
              <svg className="w-44 h-44 -rotate-90" viewBox="0 0 100 100">
                <circle className="text-surface-container" cx="50" cy="50" fill="transparent" r="38" stroke="currentColor" strokeWidth="12" />
                <circle className="text-primary" cx="50" cy="50" fill="transparent" r="38" stroke="currentColor" strokeDasharray="110 238.7" strokeDashoffset="0" strokeWidth="12" />
                <circle className="text-primary-container" cx="50" cy="50" fill="transparent" r="38" stroke="currentColor" strokeDasharray="70 238.7" strokeDashoffset="-110" strokeWidth="12" />
                <circle className="text-secondary" cx="50" cy="50" fill="transparent" r="38" stroke="currentColor" strokeDasharray="58.7 238.7" strokeDashoffset="-180" strokeWidth="12" />
              </svg>
            </div>

            <div className="flex flex-col gap-2 font-body-sm text-body-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-primary">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary" /> Deep Work
                </span>
                <span className="font-semibold text-primary">46%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-primary">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary-container" /> Habits &amp; Rituals
                </span>
                <span className="font-semibold text-primary">29%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-primary">
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary" /> Restorative &amp; Admin
                </span>
                <span className="font-semibold text-primary">25%</span>
              </div>
            </div>
          </GlassCard>
        </aside>
      </div>
    </div>
  );
}
