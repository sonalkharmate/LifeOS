import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { GlassCard, ProgressRing, Modal, ConfirmDialog } from '../components/UIPrimitives';

const CATEGORIES = [
  { name: 'Morning Cadence', sub: 'Awakening & Grounding' },
  { name: 'Cognitive Vitality', sub: 'Mind & Movement' },
  { name: 'Evening Unwind', sub: 'Restoration & Review' },
];

export default function HabitsPage() {
  const { showToast } = useToast();
  const { refreshTick } = useOutletContext() || {};
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Morning Cadence',
    icon: 'self_improvement',
    targetDaysPerWeek: 7,
  });

  const loadHabits = useCallback(async () => {
    try {
      const res = await apiRequest('/habits');
      setHabits(res.data || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadHabits();
  }, [loadHabits, refreshTick]);

  const toggleDay = async (habitId, dateKey) => {
    try {
      const res = await apiRequest(`/habits/${habitId}/toggle`, {
        method: 'POST',
        body: JSON.stringify({ dateKey }),
      });
      setHabits((prev) => prev.map((h) => (h._id === habitId ? res.data : h)));
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openCreate = () => {
    setEditingHabit(null);
    setForm({ title: '', description: '', category: 'Morning Cadence', icon: 'self_improvement', targetDaysPerWeek: 7 });
    setModalOpen(true);
  };

  const openEdit = (h) => {
    setEditingHabit(h);
    setForm({
      title: h.title,
      description: h.description || '',
      category: h.category || 'Morning Cadence',
      icon: h.icon || 'self_improvement',
      targetDaysPerWeek: h.targetDaysPerWeek || 7,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingHabit) {
        await apiRequest(`/habits/${editingHabit._id}`, { method: 'PATCH', body: JSON.stringify(form) });
        showToast('Ritual updated.');
      } else {
        await apiRequest('/habits', { method: 'POST', body: JSON.stringify(form) });
        showToast('New daily ritual added.');
      }
      setModalOpen(false);
      loadHabits();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/habits/${deleteTarget._id}`, { method: 'DELETE' });
      showToast('Ritual removed.');
      loadHabits();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const topHabit = habits.reduce((best, h) => (!best || (h.currentStreak || 0) > (best.currentStreak || 0) ? h : best), null);
  const totalSlots = habits.length * 7;
  const doneSlots = habits.reduce((acc, h) => acc + (h.last7 || []).filter((d) => d.status === 'completed').length, 0);
  const weeklyPulsePct = totalSlots > 0 ? Math.round((doneSlots / totalSlots) * 100) : 0;

  const headerDays = (habits[0]?.last7 || []).map((d) => {
    const dt = new Date(`${d.dateKey}T12:00:00`);
    return {
      dateKey: d.dateKey,
      letter: dt.toLocaleDateString('en-US', { weekday: 'narrow' }),
      num: dt.getDate(),
      isToday: d.dateKey === new Date().toISOString().slice(0, 10),
    };
  });

  return (
    <div className="w-full px-margin-mobile md:px-margin py-space-lg max-w-[1440px] mx-auto flex flex-col gap-space-lg">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-space-md">
        <div className="flex items-center gap-2">
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">Architecture</span>
          <span className="text-outline-variant">/</span>
          <span className="font-label-sm text-label-sm font-semibold text-primary uppercase tracking-wider">
            Rituals &amp; Cadence
          </span>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-1.5 bg-primary text-on-primary px-space-md py-2 rounded-lg font-label-md text-label-md hover:bg-primary-container transition-all shadow-sm"
        >
          <span className="material-symbols-outlined text-[16px]">add</span>
          <span>Log Ritual</span>
        </button>
      </div>

      {/* Hero & Quick Metrics */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg">
        <div className="max-w-2xl">
          <p className="font-meta-italic text-meta-italic text-on-surface-variant mb-1">Deliberate Daily Geometry</p>
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-primary tracking-tight">
            Daily Rituals &amp; Consistency
          </h1>
          <p className="font-headline-sm text-headline-sm text-on-surface-variant mt-2 italic">
            “Small daily inputs compounding into life architecture.”
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-space-md">
          <GlassCard className="px-space-lg py-space-md min-w-[180px]">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant block">
              Longest Current Run
            </span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="font-headline-lg text-headline-lg text-primary font-medium">
                {topHabit?.currentStreak || 0}
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant font-medium">Days</span>
            </div>
            <span className="font-meta-italic text-meta-italic text-on-surface-variant block truncate max-w-[160px]">
              {topHabit?.title || 'Start a streak'}
            </span>
          </GlassCard>

          <GlassCard className="px-space-lg py-space-md min-w-[210px] flex items-center justify-between gap-4">
            <div>
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant block">
                Weekly Pulse
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="font-headline-lg text-headline-lg text-primary font-medium">{weeklyPulsePct}%</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">Rate</span>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                {doneSlots} of {totalSlots} Done
              </span>
            </div>
            <ProgressRing value={weeklyPulsePct} size={56} strokeWidth={4.5}>
              <span className="material-symbols-outlined text-primary text-[18px]">cached</span>
            </ProgressRing>
          </GlassCard>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-lg items-start">
        {/* Weekly Matrix */}
        <section className="xl:col-span-8 flex flex-col gap-space-md">
          <GlassCard className="p-space-lg flex flex-col gap-space-md">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Weekly Tracker
                </span>
                <h2 className="font-headline-md text-headline-md text-primary mt-0.5">Active Cadence Matrix</h2>
              </div>
              <span className="px-3 py-1 rounded-lg bg-surface-container font-label-sm text-label-sm text-primary">
                Rolling 7-Day Window
              </span>
            </div>

            {loading ? (
              <div className="h-52 rounded-lg bg-surface-container animate-pulse" />
            ) : habits.length === 0 ? (
              <p className="py-8 text-center text-on-surface-variant">No habits yet. Add your first ritual above.</p>
            ) : (
              <>
                {/* Header Row */}
                <div className="grid grid-cols-12 gap-2 pt-2 text-center items-center">
                  <div className="col-span-5 text-left pl-2">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                      Habit / Ritual
                    </span>
                  </div>
                  <div className="col-span-7 grid grid-cols-7 gap-1">
                    {headerDays.map((d) => (
                      <div
                        key={d.dateKey}
                        className={`flex flex-col items-center rounded-lg py-0.5 ${
                          d.isToday ? 'bg-surface-container font-semibold' : ''
                        }`}
                      >
                        <span className="font-label-sm text-label-sm text-on-surface-variant">{d.letter}</span>
                        <span className="font-body-sm text-body-sm text-primary font-medium">{d.num}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {CATEGORIES.map((cat) => {
                  const catHabits = habits.filter((h) => (h.category || 'Morning Cadence') === cat.name);
                  if (catHabits.length === 0) return null;
                  return (
                    <div key={cat.name} className="mt-2 flex flex-col gap-2.5">
                      <div className="flex items-center gap-2 pt-1">
                        <span className="font-headline-sm text-headline-sm text-primary">{cat.name}</span>
                        <span className="text-outline-variant">•</span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                          {cat.sub}
                        </span>
                      </div>

                      {catHabits.map((h) => {
                        const atRisk = !h.completedToday && h.currentStreak > 0;
                        return (
                          <div
                            key={h._id}
                            className="grid grid-cols-12 gap-2 items-center bg-surface-container-low p-2.5 rounded-lg hover:bg-surface-container transition-all relative overflow-hidden group"
                          >
                            {atRisk && <div className="absolute left-0 top-0 bottom-0 w-1 bg-tertiary" />}
                            <div className={`col-span-5 flex items-center gap-2.5 min-w-0 pr-1 ${atRisk ? 'pl-1.5' : ''}`}>
                              <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center flex-shrink-0 text-primary">
                                <span className="material-symbols-outlined text-[18px]">{h.icon || 'check'}</span>
                              </div>
                              <div className="flex flex-col min-w-0 flex-1">
                                <span className="font-label-md text-label-md text-primary truncate">{h.title}</span>
                                <div className="flex items-center gap-2">
                                  <span className="font-meta-italic text-meta-italic text-on-surface-variant text-xs truncate">
                                    {h.currentStreak}d streak • Best {h.bestStreak}d ({h.monthlyRate}% / 30d)
                                  </span>
                                </div>
                              </div>
                              <div className="hidden group-hover:flex items-center gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => openEdit(h)}
                                  className="p-1 text-on-surface-variant hover:text-primary"
                                >
                                  <span className="material-symbols-outlined text-[15px]">edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(h)}
                                  className="p-1 text-on-surface-variant hover:text-tertiary"
                                >
                                  <span className="material-symbols-outlined text-[15px]">delete</span>
                                </button>
                              </div>
                            </div>

                            <div className="col-span-7 grid grid-cols-7 gap-1 place-items-center">
                              {(h.last7 || []).map((day) => {
                                const isDone = day.status === 'completed';
                                const isPartial = day.status === 'partial';
                                const isMissed = day.status === 'missed';
                                return (
                                  <button
                                    key={day.dateKey}
                                    type="button"
                                    onClick={() => toggleDay(h._id, day.dateKey)}
                                    title={`${h.title} — ${day.dateKey}`}
                                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-110 ${
                                      isDone
                                        ? 'bg-primary text-on-primary shadow-xs'
                                        : isPartial
                                        ? 'bg-secondary-container text-on-secondary-container'
                                        : isMissed
                                        ? 'bg-error-container text-tertiary'
                                        : 'bg-surface-container-high text-outline hover:bg-secondary-container'
                                    }`}
                                  >
                                    {isDone ? (
                                      <span className="material-symbols-outlined text-[15px]">check</span>
                                    ) : isPartial ? (
                                      <span className="material-symbols-outlined text-[14px]">horizontal_rule</span>
                                    ) : isMissed ? (
                                      <span className="material-symbols-outlined text-[14px]">close</span>
                                    ) : (
                                      <span className="w-2 h-2 rounded-full bg-secondary" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </>
            )}

            <div className="pt-2 flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm flex-wrap gap-2">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-primary" /> Completed
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-secondary-container" /> Partial
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-error-container" /> Missed
                </span>
              </div>
              <span className="font-meta-italic text-meta-italic">Tap any node to toggle completion</span>
            </div>
          </GlassCard>
        </section>

        {/* Right 4 Cols: Milestone & Correlation */}
        <aside className="xl:col-span-4 flex flex-col gap-space-md">
          <GlassCard className="p-space-lg flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-medium">
                Consistency Milestone
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant">Active Tier</span>
            </div>
            <div className="flex items-center gap-3 mt-1">
              <div className="w-12 h-12 rounded-xl bg-secondary-container flex items-center justify-center flex-shrink-0 text-primary">
                <span className="material-symbols-outlined text-[24px]">wb_sunny</span>
              </div>
              <div>
                <h3 className="font-headline-sm text-headline-sm text-primary">Ritual Architect</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Sustaining {topHabit?.currentStreak || 0} consecutive days on your primary ritual.
                </p>
              </div>
            </div>
            <div className="bg-surface-container-low p-3 rounded-lg flex flex-col gap-1.5">
              <div className="flex justify-between font-label-sm text-label-sm">
                <span className="text-primary font-medium">Next: 30-Day Architecture</span>
                <span className="text-on-surface-variant">{Math.min(30, topHabit?.currentStreak || 0)} / 30 Days</span>
              </div>
              <div className="w-full h-2 rounded-full bg-secondary-container overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${Math.min(100, Math.round(((topHabit?.currentStreak || 0) / 30) * 100))}%` }}
                />
              </div>
            </div>
          </GlassCard>

          <GlassCard className="p-space-lg flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Biometric Synthesis
                </span>
                <h3 className="font-headline-sm text-headline-sm text-primary">Energy Correlation</h3>
              </div>
              <span className="material-symbols-outlined text-outline text-[20px]">insights</span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Weekly completion rate is currently <strong className="text-primary">{weeklyPulsePct}%</strong> across{' '}
              {habits.length} daily rituals.
            </p>
            <div className="bg-surface-container-low p-3 rounded-lg">
              <svg className="w-full h-24 overflow-visible" viewBox="0 0 240 80">
                <line stroke="currentColor" className="text-outline-variant/40" strokeDasharray="3,3" strokeWidth="1" x1="0" x2="240" y1="40" y2="40" />
                <path
                  className="text-primary"
                  d="M 0,65 Q 40,55 70,30 T 130,22 T 180,45 T 240,15"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="2.5"
                />
                <circle className="text-secondary-container" cx="70" cy="30" fill="currentColor" r="3.5" />
                <circle className="text-secondary-container" cx="130" cy="22" fill="currentColor" r="3.5" />
                <circle className="text-primary" cx="240" cy="15" fill="currentColor" r="4" />
              </svg>
            </div>
          </GlassCard>
        </aside>
      </div>

      {/* Create/Edit Habit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingHabit ? 'Edit Daily Ritual' : 'Create Daily Ritual'}
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Ritual Title</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., 20-min Morning Meditation"
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Cue / Motivation</label>
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Optional cue..."
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Cadence Group</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              >
                <option value="Morning Cadence">Morning Cadence</option>
                <option value="Cognitive Vitality">Cognitive Vitality</option>
                <option value="Evening Unwind">Evening Unwind</option>
              </select>
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Icon</label>
              <select
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              >
                <option value="self_improvement">Meditation</option>
                <option value="wb_sunny">Sunlight</option>
                <option value="directions_walk">Movement</option>
                <option value="auto_stories">Reading</option>
                <option value="bedtime">Sleep / Unwind</option>
                <option value="edit_note">Journal</option>
                <option value="water_drop">Hydration</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-surface-container text-primary font-label-md text-label-md"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md">
              {editingHabit ? 'Save Ritual' : 'Create Ritual'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Ritual"
        description={`Delete "${deleteTarget?.title}" and its completion history?`}
      />
    </div>
  );
}
