import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { usePomodoro } from '../context/PomodoroContext';
import { useToast } from '../context/ToastContext';
import { GlassCard, ProgressRing, Modal } from '../components/UIPrimitives';

function getWeekDates() {
  const now = new Date();
  const day = now.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const arr = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + mondayOffset + i);
    arr.push({
      dateKey: d.toISOString().slice(0, 10),
      dayShort: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: d.getDate(),
    });
  }
  return arr;
}

function durationHours(startTime, endTime) {
  const [sh, sm] = String(startTime || '09:00').split(':').map(Number);
  const [eh, em] = String(endTime || '10:00').split(':').map(Number);
  return Math.max(0.25, (eh * 60 + em - (sh * 60 + sm)) / 60);
}

export default function DailyPlannerPage() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const { refreshTick } = useOutletContext() || {};
  const {
    mode,
    secondsLeft,
    totalSeconds,
    isRunning,
    linkedTask,
    setLinkedTask,
    sessionsToday,
    startTimer,
    pauseTimer,
    resetTimer,
    switchMode,
    logManualSession,
  } = usePomodoro();

  const weekDays = getWeekDates();
  const todayKey = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [events, setEvents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [intentionEdit, setIntentionEdit] = useState(false);
  const [intentionText, setIntentionText] = useState(user?.mantra || '');

  // Schedule block modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState(null);
  const [blockForm, setBlockForm] = useState({
    title: '',
    description: '',
    dateKey: todayKey,
    startTime: '09:00',
    endTime: '11:00',
    blockType: 'deep_focus',
    type: 'event',
  });

  // WebAudio ambient soundscape (soft brown noise)
  const [soundPlaying, setSoundPlaying] = useState(false);
  const audioCtxRef = useRef(null);

  const toggleSoundscape = () => {
    if (soundPlaying) {
      audioCtxRef.current?.close();
      audioCtxRef.current = null;
      setSoundPlaying(false);
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 0.14;
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;
      whiteNoise.connect(ctx.destination);
      whiteNoise.start(0);
      audioCtxRef.current = ctx;
      setSoundPlaying(true);
    } catch {
      showToast('Audio playback blocked by browser.', 'error');
    }
  };

  useEffect(() => {
    return () => {
      audioCtxRef.current?.close();
    };
  }, []);

  const loadPlannerData = useCallback(async () => {
    try {
      const [evRes, tRes] = await Promise.all([
        apiRequest(`/events?dateKey=${selectedDate}`),
        apiRequest('/tasks?status=pending'),
      ]);
      setEvents(evRes.data || []);
      setTasks(tRes.data || []);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [selectedDate, showToast]);

  useEffect(() => {
    loadPlannerData();
  }, [loadPlannerData, refreshTick]);

  const saveIntention = async () => {
    try {
      const res = await apiRequest('/settings/profile', {
        method: 'PATCH',
        body: JSON.stringify({ mantra: intentionText }),
      });
      updateUser(res.data);
      setIntentionEdit(false);
      showToast('Morning intention saved.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openNewBlock = () => {
    setEditingBlock(null);
    setBlockForm({
      title: '',
      description: '',
      dateKey: selectedDate,
      startTime: '10:00',
      endTime: '11:30',
      blockType: 'deep_focus',
      type: 'event',
    });
    setModalOpen(true);
  };

  const openEditBlock = (ev) => {
    setEditingBlock(ev);
    setBlockForm({
      title: ev.title,
      description: ev.description || '',
      dateKey: ev.dateKey,
      startTime: ev.startTime,
      endTime: ev.endTime,
      blockType: ev.blockType || 'deep_focus',
      type: ev.type || 'event',
    });
    setModalOpen(true);
  };

  const saveBlock = async (e) => {
    e.preventDefault();
    try {
      if (editingBlock) {
        await apiRequest(`/events/${editingBlock._id}`, {
          method: 'PATCH',
          body: JSON.stringify(blockForm),
        });
        showToast('Schedule block updated.');
      } else {
        await apiRequest('/events', {
          method: 'POST',
          body: JSON.stringify(blockForm),
        });
        showToast('Schedule block added.');
      }
      setModalOpen(false);
      loadPlannerData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const toggleBlockComplete = async (ev) => {
    try {
      await apiRequest(`/events/${ev._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !ev.completed }),
      });
      loadPlannerData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deleteBlock = async (id) => {
    try {
      await apiRequest(`/events/${id}`, { method: 'DELETE' });
      showToast('Block removed.');
      loadPlannerData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const deepHours = events
    .filter((e) => e.blockType === 'deep_focus')
    .reduce((a, e) => a + durationHours(e.startTime, e.endTime), 0);
  const restHours = events
    .filter((e) => e.blockType !== 'deep_focus')
    .reduce((a, e) => a + durationHours(e.startTime, e.endTime), 0);
  const totalPlannedHours = Number((deepHours + restHours).toFixed(1));
  const capacityPct = Math.min(100, Math.round((totalPlannedHours / 6) * 100));

  const pomProgressPct = totalSeconds > 0 ? Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100) : 0;
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="px-margin-mobile md:px-gutter-lg py-space-xl max-w-[1440px] mx-auto w-full flex flex-col gap-space-xl">
      {/* Header & Week Ribbon */}
      <header className="flex flex-col gap-space-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">
                Chrono-Architecture
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-primary/40" />
              <span className="font-meta-italic text-meta-italic text-on-surface-variant">
                Daily Rhythm &amp; Pomodoro Studio
              </span>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
              Daily Planner &amp; Focus Studio
            </h1>
          </div>

          <button
            type="button"
            onClick={openNewBlock}
            className="flex items-center gap-1.5 bg-primary text-on-primary px-5 py-2.5 rounded-lg font-label-md text-label-md shadow-sm hover:bg-primary-container transition-all self-start md:self-auto"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Schedule Block</span>
          </button>
        </div>

        {/* 7-Day Ribbon */}
        <div className="grid grid-cols-7 gap-2 glass-panel p-2 rounded-xl">
          {weekDays.map((d) => {
            const active = d.dateKey === selectedDate;
            const isToday = d.dateKey === todayKey;
            return (
              <button
                key={d.dateKey}
                type="button"
                onClick={() => setSelectedDate(d.dateKey)}
                className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-lg transition-all ${
                  active ? 'bg-primary text-on-primary shadow-sm' : 'hover:bg-surface-container text-on-surface-variant'
                }`}
              >
                <span className="font-label-sm text-label-sm uppercase tracking-wider">{d.dayShort}</span>
                <span className={`font-headline-sm text-headline-sm mt-0.5 ${active ? 'text-on-primary' : 'text-primary'}`}>
                  {d.dayNum}
                </span>
                {isToday && (
                  <span className={`w-1.5 h-1.5 rounded-full mt-1 ${active ? 'bg-secondary-container' : 'bg-primary'}`} />
                )}
              </button>
            );
          })}
        </div>

        {/* Daily Intention Callout */}
        <GlassCard className="p-space-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3 flex-1">
            <span className="font-headline-lg text-headline-lg text-secondary leading-none select-none mt-1">“</span>
            <div className="flex-1">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider block mb-1">
                Morning Intention
              </span>
              {intentionEdit ? (
                <div className="flex gap-2">
                  <input
                    value={intentionText}
                    onChange={(e) => setIntentionText(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-surface border border-primary/40 text-primary font-headline-sm"
                  />
                  <button
                    type="button"
                    onClick={saveIntention}
                    className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <p
                  onClick={() => {
                    setIntentionText(user?.mantra || '');
                    setIntentionEdit(true);
                  }}
                  title="Click to edit your daily intention"
                  className="font-headline-md text-headline-md text-primary italic leading-snug cursor-pointer hover:opacity-80"
                >
                  {user?.mantra || 'Deep architectural synthesis & undisturbed creative flow.'}
                </p>
              )}
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
            Equanimous State
          </span>
        </GlassCard>
      </header>

      {/* Main Split: Hourly Cadence (8 cols) + Pomodoro & Metrics (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
        <section className="lg:col-span-8 flex flex-col gap-space-md">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">schedule</span>
              <span className="font-label-md text-label-md uppercase tracking-wider text-primary">
                Hourly Cadence ({selectedDate})
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-4 font-meta-italic text-meta-italic text-on-surface-variant">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-secondary-container" /> Restorative
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-primary" /> Deep Focus
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-error" /> Hard Stop
              </span>
            </div>
          </div>

          <GlassCard className="p-space-lg flex flex-col gap-4">
            {events.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-headline-sm text-headline-sm text-primary">Open Horizon</p>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 mb-4">
                  No time blocks scheduled for {selectedDate}.
                </p>
                <button
                  type="button"
                  onClick={openNewBlock}
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md"
                >
                  + Add First Block
                </button>
              </div>
            ) : (
              events.map((ev) => {
                const isDeep = ev.blockType === 'deep_focus';
                const isHard = ev.blockType === 'hard_stop';
                return (
                  <div key={ev._id} className="grid grid-cols-12 gap-3 items-start">
                    <div className="col-span-3 sm:col-span-2 pt-2">
                      <span className="font-label-md text-label-md text-primary font-bold">{ev.startTime}</span>
                      <span className="block font-meta-italic text-meta-italic text-on-surface-variant/70 text-xs">
                        {ev.endTime}
                      </span>
                    </div>
                    <div className="col-span-9 sm:col-span-10">
                      <div
                        className={`rounded-xl p-4 relative overflow-hidden transition-all ${
                          isDeep
                            ? 'bg-surface-container-lowest border-l-4 border-l-primary shadow-sm'
                            : isHard
                            ? 'bg-surface-container-lowest border-l-4 border-l-error shadow-sm'
                            : 'bg-secondary-container/30'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() => toggleBlockComplete(ev)}
                              className="text-primary hover:scale-105 transition-transform"
                              title="Toggle complete"
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                {ev.completed ? 'check_circle' : 'radio_button_unchecked'}
                              </span>
                            </button>
                            <h3
                              className={`font-headline-sm text-headline-sm text-primary ${
                                ev.completed ? 'line-through opacity-60' : ''
                              }`}
                            >
                              {ev.title}
                            </h3>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditBlock(ev)}
                              className="p-1 text-on-surface-variant hover:text-primary"
                              title="Edit"
                            >
                              <span className="material-symbols-outlined text-[16px]">edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteBlock(ev._id)}
                              className="p-1 text-on-surface-variant hover:text-tertiary"
                              title="Delete"
                            >
                              <span className="material-symbols-outlined text-[16px]">delete</span>
                            </button>
                          </div>
                        </div>
                        {ev.description && (
                          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 pl-7">{ev.description}</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </GlassCard>
        </section>

        {/* Right 4 Cols: Pomodoro Studio + Focus Capacity + Soundscape */}
        <aside className="lg:col-span-4 flex flex-col gap-space-lg">
          {/* Interactive Pomodoro Timer (PRD Module 7) */}
          <GlassCard className="p-space-lg flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md uppercase tracking-wider text-primary flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px]">timer</span>
                Pomodoro Studio
              </span>
              <span className="font-label-sm text-label-sm px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container">
                {sessionsToday.filter((s) => s.sessionType === 'work').length} Logged
              </span>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-surface-container">
              {[
                { id: 'work', label: 'Focus' },
                { id: 'short_break', label: 'Short' },
                { id: 'long_break', label: 'Long' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => switchMode(m.id)}
                  className={`py-1.5 rounded-lg font-label-sm text-label-sm transition-all ${
                    mode === m.id ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Countdown Ring */}
            <div className="flex flex-col items-center py-2">
              <ProgressRing value={pomProgressPct} size={148} strokeWidth={7}>
                <div className="text-center">
                  <span className="font-headline-lg text-headline-lg text-primary font-semibold tracking-tight block">
                    {mm}:{ss}
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                    {mode === 'work' ? 'Deep Work' : mode === 'short_break' ? 'Short Break' : 'Long Break'}
                  </span>
                </div>
              </ProgressRing>
            </div>

            {/* Linked Task Selector */}
            <div>
              <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">Linked Objective</label>
              <select
                value={linkedTask?._id || ''}
                onChange={(e) => setLinkedTask(tasks.find((t) => t._id === e.target.value) || null)}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/50 text-body-sm text-primary"
              >
                <option value="">General Deep Work</option>
                {tasks.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Timer Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => (isRunning ? pauseTimer() : startTimer())}
                className="flex-1 py-2.5 rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-primary-container flex items-center justify-center gap-1.5 shadow-sm"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {isRunning ? 'pause' : 'play_arrow'}
                </span>
                <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
              </button>
              <button
                type="button"
                onClick={() => resetTimer()}
                className="px-3.5 py-2.5 rounded-xl bg-surface-container text-primary hover:bg-surface-container-high font-label-md text-label-md"
                title="Reset timer"
              >
                <span className="material-symbols-outlined text-[18px]">refresh</span>
              </button>
              <button
                type="button"
                onClick={() => logManualSession(user?.preferences?.pomodoro?.workDuration || 25, linkedTask?.title || 'Deep Work Block')}
                className="px-3 py-2.5 rounded-xl bg-secondary-container text-on-secondary-container font-label-sm text-label-sm hover:opacity-90"
                title="Log completed focus block now"
              >
                + Log
              </button>
            </div>

            {/* Recent Focus Sessions */}
            {sessionsToday.length > 0 && (
              <div className="pt-2 border-t border-outline-variant/30 flex flex-col gap-1.5 max-h-36 overflow-y-auto">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Recent Sessions</span>
                {sessionsToday.slice(0, 4).map((s) => (
                  <div key={s._id} className="flex items-center justify-between text-xs py-1">
                    <span className="text-primary truncate max-w-[180px]">{s.taskTitle || 'Focus Block'}</span>
                    <span className="font-label-sm text-on-surface-variant">{s.durationMinutes}m</span>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          {/* Focus Capacity */}
          <GlassCard className="p-space-lg flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md uppercase tracking-wider text-primary">Focus Capacity</span>
              <span className="font-meta-italic text-meta-italic text-on-surface-variant">Target: 6.0h</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-surface-container-lowest rounded-xl">
              <div>
                <span className="font-headline-lg text-headline-lg text-primary">{totalPlannedHours}h</span>
                <span className="block font-label-sm text-label-sm text-on-surface-variant">Planned Effort</span>
              </div>
              <ProgressRing value={capacityPct} size={56} strokeWidth={4.5}>
                <span className="font-label-sm text-label-sm text-primary font-bold">{capacityPct}%</span>
              </ProgressRing>
            </div>
          </GlassCard>

          {/* Ambient Soundscape */}
          <GlassCard className="p-space-lg flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md uppercase tracking-wider text-primary flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px]">graphic_eq</span>
                Ambient Soundscape
              </span>
              <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
                {soundPlaying ? 'Playing' : 'Standby'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-surface-container-lowest flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-primary text-on-primary flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-[20px]">forest</span>
                </div>
                <div className="truncate">
                  <span className="font-label-md text-label-md text-primary block truncate">Warm Cedarwood &amp; Rain</span>
                  <span className="font-meta-italic text-meta-italic text-on-surface-variant text-xs">
                    Brownian Ambient Noise
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={toggleSoundscape}
                className="p-2.5 rounded-full bg-primary text-on-primary hover:bg-primary-container transition-all"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {soundPlaying ? 'pause' : 'play_arrow'}
                </span>
              </button>
            </div>
          </GlassCard>
        </aside>
      </div>

      {/* Schedule Block Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingBlock ? 'Edit Schedule Block' : 'Schedule Time Block'}
      >
        <form onSubmit={saveBlock} className="flex flex-col gap-4">
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Title</label>
            <input
              required
              value={blockForm.title}
              onChange={(e) => setBlockForm({ ...blockForm, title: e.target.value })}
              placeholder="Deep Work: System Architecture"
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Date</label>
              <input
                type="date"
                value={blockForm.dateKey}
                onChange={(e) => setBlockForm({ ...blockForm, dateKey: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Start</label>
              <input
                type="time"
                value={blockForm.startTime}
                onChange={(e) => setBlockForm({ ...blockForm, startTime: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">End</label>
              <input
                type="time"
                value={blockForm.endTime}
                onChange={(e) => setBlockForm({ ...blockForm, endTime: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Cadence Type</label>
              <select
                value={blockForm.blockType}
                onChange={(e) => setBlockForm({ ...blockForm, blockType: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              >
                <option value="deep_focus">Deep Focus</option>
                <option value="restorative">Restorative</option>
                <option value="sync">Sync / Meeting</option>
                <option value="hard_stop">Hard Stop</option>
              </select>
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Calendar Kind</label>
              <select
                value={blockForm.type}
                onChange={(e) => setBlockForm({ ...blockForm, type: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              >
                <option value="event">Event</option>
                <option value="deadline">Deadline</option>
                <option value="important">Important Date</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Notes</label>
            <textarea
              rows={2}
              value={blockForm.description}
              onChange={(e) => setBlockForm({ ...blockForm, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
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
              Save Block
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
