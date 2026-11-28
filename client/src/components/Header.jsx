import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePomodoro } from '../context/PomodoroContext';
import { apiRequest } from '../utils/api';

export default function Header({ onOpenMobileMenu, onOpenCommandPalette, onOpenQuickEntry }) {
  const { user } = useAuth();
  const { isRunning, secondsLeft, mode } = usePomodoro();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  useEffect(() => {
    apiRequest('/dashboard/summary')
      .then((res) => {
        const list = [];
        const high = res.data?.tasksSummary?.highPriority || 0;
        if (high > 0) list.push({ id: 'hp', title: `${high} high-priority objective${high > 1 ? 's' : ''} awaiting focus`, path: '/tasks' });
        const upcoming = res.data?.upcomingEvents || [];
        upcoming.slice(0, 2).forEach((ev) => {
          list.push({ id: ev._id, title: `${ev.title} (${ev.startTime})`, path: '/daily-planner' });
        });
        setAlerts(list);
      })
      .catch(() => {});
  }, []);

  const initials = (user?.name || 'SV')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <header className="fixed top-0 left-0 lg:left-64 right-0 h-16 z-40 bg-oat-milk text-forest-green transition-all glass-header">
      <div className="h-16 w-full px-4 md:px-gutter-lg flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-lg text-primary hover:bg-surface-container-high transition-colors"
            aria-label="Open navigation menu"
          >
            <span className="material-symbols-outlined text-[22px]">menu</span>
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-headline-sm text-headline-sm text-primary truncate">{todayFormatted}</span>
            <span className="text-outline-variant hidden sm:inline">•</span>
            <span className="font-meta-italic text-meta-italic text-on-surface-variant hidden sm:inline truncate">
              Focus on intention
            </span>
          </div>
          <div className="hidden xl:flex items-center px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
            Quarter 4 Ritual
          </div>
        </div>

        <div className="flex items-center gap-2.5 md:gap-space-md">
          {isRunning && (
            <button
              type="button"
              onClick={() => navigate('/daily-planner')}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary text-on-primary font-label-sm text-label-sm shadow-sm animate-pulse"
            >
              <span className="material-symbols-outlined text-[15px]">timer</span>
              <span>
                {mode === 'work' ? 'Focus' : 'Break'} {mm}:{ss}
              </span>
            </button>
          )}

          {/* Global Search Trigger */}
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="hidden md:flex items-center gap-space-sm glass-panel px-space-md py-1.5 rounded-lg text-left hover:border-primary/30 transition-colors"
          >
            <span className="material-symbols-outlined text-outline text-[18px]">search</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant/70 w-40 lg:w-56 truncate">
              Search horizon or notes...
            </span>
            <kbd className="font-label-sm text-label-sm text-outline-variant bg-surface-container px-1.5 py-0.5 rounded">
              ⌘K
            </kbd>
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              className="relative p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
              aria-label="Notifications"
            >
              <span className="material-symbols-outlined text-[20px]">notifications</span>
              {alerts.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-error ring-2 ring-surface"></span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl bg-surface-container-lowest border border-outline-variant/40 shadow-xl p-3 z-50">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-outline-variant/20">
                  <span className="font-label-md text-label-md text-primary">Today’s Horizon Alerts</span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs text-on-surface-variant hover:text-primary"
                  >
                    Close
                  </button>
                </div>
                {alerts.length === 0 ? (
                  <p className="font-body-sm text-body-sm text-on-surface-variant py-3 text-center">
                    All systems serene. No urgent alerts.
                  </p>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    {alerts.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate(a.path);
                        }}
                        className="text-left p-2 rounded-lg hover:bg-surface-container transition-colors flex items-start gap-2"
                      >
                        <span className="w-2 h-2 rounded-full bg-tertiary mt-1.5 flex-shrink-0" />
                        <span className="font-body-sm text-body-sm text-on-surface">{a.title}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenQuickEntry}
            className="flex items-center gap-space-xs bg-primary text-on-primary px-3 md:px-space-md py-2 rounded-lg font-label-md text-label-md hover:bg-primary-container transition-all shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span className="hidden sm:inline">New Entry</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-label-md text-label-md flex-shrink-0"
            title="Account Settings"
          >
            {initials}
          </button>
        </div>
      </div>
    </header>
  );
}
