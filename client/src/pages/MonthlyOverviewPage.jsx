import React, { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { GlassCard, Modal } from '../components/UIPrimitives';

export default function MonthlyOverviewPage() {
  const { showToast } = useToast();
  const { refreshTick } = useOutletContext() || {};
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-indexed

  const [events, setEvents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [finance, setFinance] = useState(null);
  const [selectedDayKey, setSelectedDayKey] = useState(now.toISOString().slice(0, 10));

  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [evForm, setEvForm] = useState({
    title: '',
    description: '',
    dateKey: now.toISOString().slice(0, 10),
    startTime: '10:00',
    endTime: '11:00',
    type: 'event',
  });

  const loadMonthly = useCallback(async () => {
    const startStr = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const lastDay = new Date(year, month + 1, 0).getDate();
    const endStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

    try {
      const [evRes, aRes, fRes] = await Promise.all([
        apiRequest(`/events?start=${startStr}&end=${endStr}`),
        apiRequest('/analytics/overview?range=30d'),
        apiRequest('/finance/overview'),
      ]);
      setEvents(evRes.data || []);
      setAnalytics(aRes.data);
      setFinance(fRes.data);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [year, month, showToast]);

  useEffect(() => {
    loadMonthly();
  }, [loadMonthly, refreshTick]);

  const shiftMonth = (delta) => {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/events', { method: 'POST', body: JSON.stringify(evForm) });
      showToast('Calendar event created.');
      setEventModalOpen(false);
      loadMonthly();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteEvent = async (id) => {
    try {
      await apiRequest(`/events/${id}`, { method: 'DELETE' });
      showToast('Event removed.');
      loadMonthly();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const monthLabel = new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay(); // 0=Sun
  const leadingBlanks = firstWeekday === 0 ? 6 : firstWeekday - 1; // Monday-first grid
  const todayKey = new Date().toISOString().slice(0, 10);

  const selectedDayEvents = events.filter((e) => e.dateKey === selectedDayKey);
  const totals = analytics?.totals || { avgGoalProgress: 0, totalFocusHours: 0, completedTasks: 0 };
  const finSummary = finance?.summary || { monthlyInflow: 0, savingsRate: 0 };

  return (
    <div className="px-margin-mobile md:px-gutter-lg py-space-xl max-w-[1440px] mx-auto w-full flex flex-col gap-space-xl">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-label-sm text-label-sm tracking-widest text-primary/70 uppercase">
              Macro Horizon Synthesis
            </span>
            <span className="text-outline-variant">/</span>
            <span className="px-2 py-0.5 rounded-full bg-secondary-container/60 text-on-secondary-container font-label-sm text-label-sm">
              Monthly Calendar
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
            Monthly Architecture &amp; Calendar
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Holistic calibration of deadlines, events, goal velocity, and deep work cadence.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <div className="flex items-center gap-1 glass-panel px-3 py-1.5 rounded-lg">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="p-1 text-on-surface-variant hover:text-primary"
              title="Previous month"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
            <div className="flex items-center gap-1.5 px-2">
              <span className="material-symbols-outlined text-[16px] text-primary">calendar_month</span>
              <span className="font-label-md text-label-md text-primary">{monthLabel}</span>
            </div>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="p-1 text-on-surface-variant hover:text-primary"
              title="Next month"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setEvForm({
                title: '',
                description: '',
                dateKey: selectedDayKey,
                startTime: '10:00',
                endTime: '11:00',
                type: 'event',
              });
              setEventModalOpen(true);
            }}
            className="flex items-center gap-1.5 bg-primary text-on-primary hover:bg-primary-container px-4 py-2 rounded-lg font-label-md text-label-md shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>New Event</span>
          </button>
        </div>
      </div>

      {/* Macro Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
        <GlassCard className="p-space-lg">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Goal Velocity</span>
          <div className="my-2 flex items-baseline gap-2">
            <span className="font-headline-lg text-headline-lg text-primary">{totals.avgGoalProgress}%</span>
            <span className="font-meta-italic text-meta-italic text-on-surface-variant">avg progress</span>
          </div>
        </GlassCard>
        <GlassCard className="p-space-lg">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
            Net Capital Inflow
          </span>
          <div className="my-2 flex items-baseline gap-2">
            <span className="font-headline-lg text-headline-lg text-primary">
              +${Number(finSummary.monthlyInflow || 0).toLocaleString()}
            </span>
            <span className="font-meta-italic text-meta-italic text-on-surface-variant">{finSummary.savingsRate}% saved</span>
          </div>
        </GlassCard>
        <GlassCard className="p-space-lg">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
            30-Day Focus
          </span>
          <div className="my-2 flex items-baseline gap-2">
            <span className="font-headline-lg text-headline-lg text-primary">{totals.totalFocusHours}h</span>
            <span className="font-meta-italic text-meta-italic text-on-surface-variant">deep sessions</span>
          </div>
        </GlassCard>
        <GlassCard className="p-space-lg">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
            Scheduled Events
          </span>
          <div className="my-2 flex items-baseline gap-2">
            <span className="font-headline-lg text-headline-lg text-primary">{events.length}</span>
            <span className="font-meta-italic text-meta-italic text-on-surface-variant">this month</span>
          </div>
        </GlassCard>
      </div>

      {/* Calendar Grid + Selected Day Agenda */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-lg items-start">
        <GlassCard className="xl:col-span-8 p-space-lg flex flex-col gap-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                Interactive Calendar
              </span>
              <h2 className="font-headline-md text-headline-md text-primary">Month-at-a-Glance</h2>
            </div>
            <div className="flex items-center gap-3 font-label-sm text-label-sm text-on-surface-variant">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" /> Today
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-tertiary-container" /> Deadline
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary-container" /> Event
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center py-1 font-label-sm text-label-sm text-on-surface-variant uppercase">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: leadingBlanks }).map((_, i) => (
              <div key={`blank-${i}`} className="aspect-square rounded-lg bg-surface-container-low/30 opacity-40" />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const dayNum = i + 1;
              const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const dayEvents = events.filter((e) => e.dateKey === dateKey);
              const isToday = dateKey === todayKey;
              const isSelected = dateKey === selectedDayKey;
              const hasDeadline = dayEvents.some((e) => e.type === 'deadline');

              return (
                <button
                  key={dateKey}
                  type="button"
                  onClick={() => setSelectedDayKey(dateKey)}
                  className={`aspect-square p-2 rounded-lg flex flex-col justify-between text-left transition-all ${
                    isToday
                      ? 'bg-primary text-on-primary shadow-md'
                      : isSelected
                      ? 'bg-secondary-container text-on-secondary-container ring-2 ring-primary'
                      : dayEvents.length > 0
                      ? 'bg-primary-fixed/60 text-primary hover:bg-primary-fixed'
                      : 'bg-surface-container hover:bg-surface-container-high text-primary'
                  }`}
                >
                  <span className="font-label-sm text-label-sm font-semibold">{dayNum}</span>
                  {dayEvents.length > 0 && (
                    <div className="flex items-center gap-1">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          hasDeadline ? 'bg-tertiary-container' : isToday ? 'bg-secondary-container' : 'bg-primary'
                        }`}
                      />
                      <span className="text-[10px] font-medium truncate hidden sm:inline">{dayEvents.length}</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </GlassCard>

        {/* Right: Day Inspector */}
        <GlassCard className="xl:col-span-4 p-space-lg flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                Selected Date
              </span>
              <h3 className="font-headline-md text-headline-md text-primary">{selectedDayKey}</h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setEvForm({
                  title: '',
                  description: '',
                  dateKey: selectedDayKey,
                  startTime: '10:00',
                  endTime: '11:00',
                  type: 'event',
                });
                setEventModalOpen(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm"
            >
              + Add
            </button>
          </div>

          {selectedDayEvents.length === 0 ? (
            <p className="font-body-sm text-body-sm text-on-surface-variant py-6 text-center">
              No events or deadlines scheduled for {selectedDayKey}.
            </p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {selectedDayEvents.map((ev) => (
                <div key={ev._id} className="p-3 rounded-xl bg-surface-container-low flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm uppercase ${
                          ev.type === 'deadline'
                            ? 'bg-error-container text-tertiary'
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        {ev.type}
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">
                        {ev.startTime}–{ev.endTime}
                      </span>
                    </div>
                    <h4 className="font-headline-sm text-headline-sm text-primary mt-1">{ev.title}</h4>
                    {ev.description && (
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{ev.description}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(ev._id)}
                    className="p-1 text-on-surface-variant hover:text-tertiary"
                    title="Delete event"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {/* Add Event Modal */}
      <Modal open={eventModalOpen} onClose={() => setEventModalOpen(false)} title="Create Calendar Event">
        <form onSubmit={handleAddEvent} className="flex flex-col gap-4">
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Event / Deadline Title</label>
            <input
              required
              value={evForm.title}
              onChange={(e) => setEvForm({ ...evForm, title: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Date</label>
              <input
                type="date"
                value={evForm.dateKey}
                onChange={(e) => setEvForm({ ...evForm, dateKey: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Start</label>
              <input
                type="time"
                value={evForm.startTime}
                onChange={(e) => setEvForm({ ...evForm, startTime: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              />
            </div>
            <div>
              <label className="block font-label-md text-label-md text-primary mb-1">Type</label>
              <select
                value={evForm.type}
                onChange={(e) => setEvForm({ ...evForm, type: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
              >
                <option value="event">Event</option>
                <option value="deadline">Deadline</option>
                <option value="important">Important</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Notes</label>
            <textarea
              rows={2}
              value={evForm.description}
              onChange={(e) => setEvForm({ ...evForm, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEventModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-surface-container text-primary font-label-md text-label-md"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md">
              Save Event
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
