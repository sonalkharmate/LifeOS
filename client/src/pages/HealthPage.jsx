import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { GlassCard, Modal } from '../components/UIPrimitives';

export default function HealthPage() {
  const { showToast } = useToast();
  const { refreshTick } = useOutletContext() || {};
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    sleepHours: 8.0,
    sleepQuality: 92,
    steps: 8500,
    hrvMs: 78,
    restingHr: 48,
    workoutTitle: '',
    workoutCategory: 'Strength',
    workoutDuration: 45,
    workoutRpe: 7,
  });

  const loadHealth = useCallback(async () => {
    try {
      const res = await apiRequest('/health');
      setLogs(res.data || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadHealth();
  }, [loadHealth, refreshTick]);

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayLog = logs.find((l) => l.dateKey === todayKey) || logs[0] || {
    dateKey: todayKey,
    sleepHours: 8.2,
    sleepQuality: 94,
    deepSleepHours: 2.2,
    remSleepHours: 1.8,
    hydrationLiters: 2.5,
    hydrationTarget: 3.2,
    steps: 8420,
    hrvMs: 78,
    restingHr: 48,
    anchors: [],
    workouts: [],
  };

  const adjustHydration = async (delta) => {
    const nextLiters = Math.max(0, Math.min(5, Number((Number(todayLog.hydrationLiters || 0) + delta).toFixed(1))));
    try {
      await apiRequest('/health/log', {
        method: 'POST',
        body: JSON.stringify({ dateKey: todayKey, hydrationLiters: nextLiters }),
      });
      loadHealth();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleAnchor = async (anchorId) => {
    const nextAnchors = (todayLog.anchors || []).map((a) =>
      a.id === anchorId ? { ...a, completed: !a.completed } : a
    );
    try {
      await apiRequest('/health/log', {
        method: 'POST',
        body: JSON.stringify({ dateKey: todayKey, anchors: nextAnchors }),
      });
      loadHealth();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleLogSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        dateKey: todayKey,
        sleepHours: Number(form.sleepHours),
        sleepQuality: Number(form.sleepQuality),
        steps: Number(form.steps),
        hrvMs: Number(form.hrvMs),
        restingHr: Number(form.restingHr),
      };
      if (form.workoutTitle.trim()) {
        payload.newWorkout = {
          title: form.workoutTitle.trim(),
          category: form.workoutCategory,
          durationMinutes: Number(form.workoutDuration),
          rpe: Number(form.workoutRpe),
        };
      }
      await apiRequest('/health/log', { method: 'POST', body: JSON.stringify(payload) });
      showToast('Vitals & movement saved.');
      setModalOpen(false);
      loadHealth();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const cupsFilled = Math.round((Number(todayLog.hydrationLiters || 0) / 0.5));
  const hydrationPct = Math.min(100, Math.round(((todayLog.hydrationLiters || 0) / (todayLog.hydrationTarget || 3.2)) * 100));
  const weekLogs = [...logs].slice(0, 7).reverse();

  return (
    <div className="max-w-[1440px] w-full mx-auto px-margin-mobile md:px-gutter-lg py-space-lg flex flex-col gap-space-xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-label-sm text-label-sm text-secondary tracking-widest uppercase">
              Somatic Architecture / Vitality &amp; Rest
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
            Health, Recovery &amp; Movement
          </h1>
          <p className="font-meta-italic text-meta-italic text-on-surface-variant max-w-xl">
            An intentional ledger for physiological restoration, deliberate exertion, and fluid balance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-4 py-2 rounded-full bg-secondary-container text-on-secondary-container flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="font-label-md text-label-md">Recovery: {todayLog.sleepQuality || 92}%</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setForm({
                sleepHours: todayLog.sleepHours || 8,
                sleepQuality: todayLog.sleepQuality || 92,
                steps: todayLog.steps || 8420,
                hrvMs: todayLog.hrvMs || 78,
                restingHr: todayLog.restingHr || 48,
                workoutTitle: '',
                workoutCategory: 'Strength',
                workoutDuration: 45,
                workoutRpe: 7,
              });
              setModalOpen(true);
            }}
            className="flex items-center gap-1.5 bg-primary text-on-primary px-4 py-2.5 rounded-lg font-label-md text-label-md hover:bg-primary-container shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            <span>Log Vitals &amp; Workout</span>
          </button>
        </div>
      </div>

      {/* Top 4 Vitals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
        <GlassCard className="p-space-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-primary">bedtime</span>
              Sleep Cadence
            </span>
            <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
              {todayLog.sleepQuality}% Efficacy
            </span>
          </div>
          <div className="my-3">
            <span className="font-display-lg text-display-lg text-primary">
              {Math.floor(todayLog.sleepHours)}h {Math.round((todayLog.sleepHours % 1) * 60)}m
            </span>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              Deep: <strong className="text-primary">{todayLog.deepSleepHours || 2.1}h</strong> · REM:{' '}
              <strong className="text-primary">{todayLog.remSleepHours || 1.7}h</strong>
            </p>
          </div>
        </GlassCard>

        <GlassCard className="p-space-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-primary">water_drop</span>
              Hydration
            </span>
            <span className="font-label-sm text-label-sm text-primary">{hydrationPct}%</span>
          </div>
          <div className="my-3">
            <div className="flex items-baseline gap-2">
              <span className="font-display-lg text-display-lg text-primary">{todayLog.hydrationLiters}L</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">/ {todayLog.hydrationTarget}L</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              {[1, 2, 3, 4, 5, 6].map((cup) => (
                <button
                  key={cup}
                  type="button"
                  onClick={() => adjustHydration(cup <= cupsFilled ? -0.5 : 0.5)}
                  className={`w-6 h-8 rounded-sm flex items-center justify-center transition-transform hover:scale-105 ${
                    cup <= cupsFilled ? 'bg-primary text-on-primary' : 'bg-surface-container-highest text-outline'
                  }`}
                  title="Tap to adjust hydration (+/- 0.5L)"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {cup <= cupsFilled ? 'local_drink' : 'add'}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="w-full bg-surface-container-highest rounded-full h-1.5 overflow-hidden">
            <div className="bg-primary h-full rounded-full transition-all" style={{ width: `${hydrationPct}%` }} />
          </div>
        </GlassCard>

        <GlassCard className="p-space-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-primary">fitness_center</span>
              Movement Strain
            </span>
            <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
              Active
            </span>
          </div>
          <div className="my-3">
            <div className="flex items-baseline gap-2">
              <span className="font-display-lg text-display-lg text-primary">
                {Number(todayLog.steps || 0).toLocaleString()}
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">steps</span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              {(todayLog.workouts || []).length} logged session(s) today
            </p>
          </div>
        </GlassCard>

        <GlassCard className="p-space-lg flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-primary">ecg_heart</span>
              Autonomic Tone
            </span>
            <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm">
              Restorative
            </span>
          </div>
          <div className="my-3">
            <span className="font-display-lg text-display-lg text-primary">
              {todayLog.hrvMs}
              <span className="text-headline-md font-normal text-on-surface-variant ml-1">ms</span>
            </span>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              Resting HR: <strong className="text-primary">{todayLog.restingHr} bpm</strong>
            </p>
          </div>
        </GlassCard>
      </div>

      {/* 7-Day Sleep Chart + Restoration Anchors */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
        <GlassCard className="lg:col-span-8 p-space-lg flex flex-col justify-between gap-4">
          <div>
            <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest">
              Chronobiological Rhythm
            </span>
            <h2 className="font-headline-md text-headline-md text-primary">7-Day Sleep Architecture</h2>
          </div>

          {loading ? (
            <div className="h-52 rounded-lg bg-surface-container animate-pulse" />
          ) : (
            <div className="h-56 bg-surface-container-low rounded-xl p-4 flex items-end justify-between gap-3">
              {weekLogs.map((l) => {
                const hPct = Math.min(100, Math.round((Number(l.sleepHours || 7) / 10) * 100));
                const deficit = Number(l.sleepHours || 0) < 6.5;
                const dayLabel = new Date(`${l.dateKey}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' });
                return (
                  <div key={l.dateKey} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    <span className="font-label-sm text-label-sm text-primary opacity-80">{l.sleepHours}h</span>
                    <div
                      className={`w-full max-w-[44px] rounded-t-md transition-all ${
                        deficit ? 'bg-tertiary-container' : 'bg-primary'
                      }`}
                      style={{ height: `${hPct}%` }}
                    />
                    <span className={`font-label-sm text-label-sm ${deficit ? 'text-tertiary font-semibold' : 'text-on-surface-variant'}`}>
                      {l.dateKey === todayKey ? 'Today' : dayLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </GlassCard>

        <GlassCard className="lg:col-span-4 p-space-lg flex flex-col gap-3">
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
            Today’s Restoration Anchors
          </span>
          {(todayLog.anchors || []).length === 0 ? (
            <p className="text-sm text-on-surface-variant">No restoration anchors logged yet.</p>
          ) : (
            todayLog.anchors.map((a) => (
              <label
                key={a.id}
                className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={a.completed}
                    onChange={() => toggleAnchor(a.id)}
                    className="w-4 h-4 rounded accent-primary cursor-pointer"
                  />
                  <span className={`font-body-sm text-body-sm ${a.completed ? 'line-through opacity-70' : 'text-primary font-medium'}`}>
                    {a.title}
                  </span>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant">{a.timeLabel}</span>
              </label>
            ))
          )}

          <div className="mt-2 pt-3 border-t border-outline-variant/30">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary block mb-2">
              Movement Log
            </span>
            {(todayLog.workouts || []).map((w) => (
              <div key={w.id} className="p-2.5 rounded-lg bg-surface-container-low mb-2">
                <div className="flex justify-between font-label-md text-label-md text-primary">
                  <span>{w.title}</span>
                  <span>{w.durationMinutes}m</span>
                </div>
                <span className="font-meta-italic text-meta-italic text-on-surface-variant text-xs">
                  {w.category} • RPE {w.rpe}
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Log Vitals Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log Vitals & Workout">
        <form onSubmit={handleLogSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Sleep (hours)</label>
              <input
                type="number"
                step="0.1"
                value={form.sleepHours}
                onChange={(e) => setForm({ ...form, sleepHours: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Sleep Quality (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={form.sleepQuality}
                onChange={(e) => setForm({ ...form, sleepQuality: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Steps</label>
              <input
                type="number"
                value={form.steps}
                onChange={(e) => setForm({ ...form, steps: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">HRV (ms)</label>
              <input
                type="number"
                value={form.hrvMs}
                onChange={(e) => setForm({ ...form, hrvMs: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-outline-variant/30">
            <span className="font-label-md text-label-md text-primary block mb-2">Optional Workout Session</span>
            <input
              value={form.workoutTitle}
              onChange={(e) => setForm({ ...form, workoutTitle: e.target.value })}
              placeholder="e.g., Kettlebell Compound & Mobility"
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary mb-2"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                value={form.workoutDuration}
                onChange={(e) => setForm({ ...form, workoutDuration: e.target.value })}
                placeholder="Minutes"
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
              <input
                type="number"
                step="0.5"
                min={1}
                max={10}
                value={form.workoutRpe}
                onChange={(e) => setForm({ ...form, workoutRpe: e.target.value })}
                placeholder="RPE (1-10)"
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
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
              Save Vitals
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
