import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../utils/api';
import { GlassCard, ConfirmDialog } from '../components/UIPrimitives';

export default function SettingsPage() {
  const { user, updateUser, logout, applyThemePreferences } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [vocation, setVocation] = useState(user?.vocation || '');
  const [timezone, setTimezone] = useState(user?.timezone || 'Asia/Kolkata');
  const [mantra, setMantra] = useState(user?.mantra || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const prefs = user?.preferences || {};
  const [theme, setTheme] = useState(prefs.theme || 'light');
  const [glassBlur, setGlassBlur] = useState(prefs.glassBlur ?? 20);
  const [weekStartsOn, setWeekStartsOn] = useState(prefs.weekStartsOn || 'monday');
  const [timeFormat, setTimeFormat] = useState(prefs.timeFormat || '12h');
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(prefs.quietHoursEnabled ?? true);
  const [quietStart, setQuietStart] = useState(prefs.quietStart || '21:30');
  const [quietEnd, setQuietEnd] = useState(prefs.quietEnd || '07:30');
  const [workDuration, setWorkDuration] = useState(prefs.pomodoro?.workDuration ?? 25);
  const [shortBreakDuration, setShortBreakDuration] = useState(prefs.pomodoro?.shortBreakDuration ?? 5);
  const [longBreakDuration, setLongBreakDuration] = useState(prefs.pomodoro?.longBreakDuration ?? 15);

  const [saving, setSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const handleThemeSelect = (nextTheme) => {
    setTheme(nextTheme);
    applyThemePreferences({ theme: nextTheme, glassBlur });
  };

  const handleBlurChange = (val) => {
    const num = Number(val);
    setGlassBlur(num);
    applyThemePreferences({ theme, glassBlur: num });
  };

  const handleSaveAll = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      const profilePayload = { name, vocation, timezone, mantra };
      if (newPassword) {
        profilePayload.currentPassword = currentPassword;
        profilePayload.newPassword = newPassword;
      }
      await apiRequest('/settings/profile', {
        method: 'PATCH',
        body: JSON.stringify(profilePayload),
      });

      const prefRes = await apiRequest('/settings/preferences', {
        method: 'PATCH',
        body: JSON.stringify({
          theme,
          glassBlur: Number(glassBlur),
          weekStartsOn,
          timeFormat,
          quietHoursEnabled,
          quietStart,
          quietEnd,
          pomodoro: {
            workDuration: Number(workDuration) || 25,
            shortBreakDuration: Number(shortBreakDuration) || 5,
            longBreakDuration: Number(longBreakDuration) || 15,
          },
        }),
      });

      updateUser(prefRes.data);
      setCurrentPassword('');
      setNewPassword('');
      showToast('System preferences & profile synced.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    try {
      const res = await apiRequest('/settings/export');
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lifeos-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Workspace exported as JSON.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleReset = async () => {
    try {
      await apiRequest('/settings/reset', {
        method: 'POST',
        body: JSON.stringify({ reseed: true }),
      });
      showToast('Workspace reset to fresh starter state.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-margin-mobile md:px-margin py-space-xl flex flex-col gap-space-xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
        <div>
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
            Configuration &amp; Protocols
          </span>
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-primary tracking-tight mt-1">
            System Preferences &amp; Profile
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant">
            Tailor the editorial atmosphere, Pomodoro defaults, and account identity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2.5 rounded-lg font-label-md text-label-md text-tertiary bg-error-container hover:opacity-90 transition-all"
          >
            Sign Out
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-lg font-label-md text-label-md text-on-primary bg-primary hover:bg-primary-container shadow-sm disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[18px]">check</span>
            <span>{saving ? 'Syncing...' : 'Save Modifications'}</span>
          </button>
        </div>
      </div>

      {/* Section 1: Profile & Persona */}
      <GlassCard className="p-space-lg flex flex-col gap-space-lg">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-label-sm text-label-sm text-primary uppercase tracking-widest font-bold">Module 01</span>
            <h2 className="font-headline-md text-headline-md text-primary">Profile &amp; Persona</h2>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm">
            {user?.email}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Display Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Vocation / Focus</label>
            <input
              value={vocation}
              onChange={(e) => setVocation(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Timezone</label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            >
              <option value="Asia/Kolkata">India Standard Time (IST)</option>
              <option value="Europe/Zurich">Zurich / Geneva (CET)</option>
              <option value="Europe/London">London (GMT/BST)</option>
              <option value="America/New_York">New York (EST)</option>
              <option value="Asia/Tokyo">Tokyo / Kyoto (JST)</option>
            </select>
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Change Password (optional)</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="password"
                placeholder="Current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary text-sm"
              />
              <input
                type="password"
                placeholder="New password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary text-sm"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block font-label-md text-label-md text-primary mb-1">Daily Governing Mantra</label>
          <textarea
            rows={2}
            value={mantra}
            onChange={(e) => setMantra(e.target.value)}
            className="w-full p-3.5 rounded-lg bg-surface border border-outline-variant/60 font-headline-sm text-headline-sm text-primary italic"
          />
        </div>
      </GlassCard>

      {/* Section 2: Visual Atmosphere */}
      <GlassCard className="p-space-lg flex flex-col gap-space-lg">
        <div>
          <span className="font-label-sm text-label-sm text-primary uppercase tracking-widest font-bold">Module 02</span>
          <h2 className="font-headline-md text-headline-md text-primary">Visual Atmosphere &amp; Theme</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              id: 'light',
              title: 'Warm Oat Milk',
              desc: 'Tactile Stitch editorial cream with deep forest ink',
              swatches: ['#fff8f0', '#0b3323', '#fed2d3'],
            },
            {
              id: 'paper',
              title: 'Studio Raw Paper',
              desc: 'PRD sage-tinted botanical paper palette',
              swatches: ['#f4f5f0', '#263c31', '#e9d9bd'],
            },
            {
              id: 'dark',
              title: 'Obsidian Solitude',
              desc: 'Low-stimulus nocturnal forest slate environment',
              swatches: ['#161e1a', '#a6d0b8', '#29362f'],
            },
          ].map((opt) => {
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleThemeSelect(opt.id)}
                className={`p-4 rounded-xl text-left transition-all flex flex-col justify-between h-32 ${
                  active
                    ? 'bg-surface-container ring-2 ring-primary shadow-sm'
                    : 'bg-surface-container-low hover:bg-surface-container'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="font-label-md text-label-md text-primary font-bold">{opt.title}</span>
                  {active && (
                    <span className="w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center">
                      <span className="material-symbols-outlined text-[13px]">check</span>
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {opt.swatches.map((hex) => (
                    <span
                      key={hex}
                      className="w-5 h-5 rounded-full border border-outline-variant/40"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <span className="font-meta-italic text-meta-italic text-on-surface-variant text-xs">{opt.desc}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 rounded-xl bg-surface-container-low flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-label-md text-label-md text-primary">Glassmorphic Blur Intensity</span>
            <span className="px-2.5 py-1 rounded-md bg-surface text-primary font-label-md text-label-md">
              {glassBlur}px
            </span>
          </div>
          <input
            type="range"
            min={4}
            max={32}
            value={glassBlur}
            onChange={(e) => handleBlurChange(e.target.value)}
            className="w-full accent-primary cursor-pointer"
          />
        </div>
      </GlassCard>

      {/* Section 3: Pomodoro & Cadence */}
      <GlassCard className="p-space-lg flex flex-col gap-space-lg">
        <div>
          <span className="font-label-sm text-label-sm text-primary uppercase tracking-widest font-bold">Module 03</span>
          <h2 className="font-headline-md text-headline-md text-primary">Pomodoro &amp; Cadence Protocols</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Work Duration (min)</label>
            <input
              type="number"
              min={1}
              max={120}
              value={workDuration}
              onChange={(e) => setWorkDuration(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Short Break (min)</label>
            <input
              type="number"
              min={1}
              max={60}
              value={shortBreakDuration}
              onChange={(e) => setShortBreakDuration(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Long Break (min)</label>
            <input
              type="number"
              min={1}
              max={90}
              value={longBreakDuration}
              onChange={(e) => setLongBreakDuration(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Week Starts On</label>
            <select
              value={weekStartsOn}
              onChange={(e) => setWeekStartsOn(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            >
              <option value="monday">Monday</option>
              <option value="sunday">Sunday</option>
            </select>
          </div>
          <div>
            <label className="block font-label-md text-label-md text-primary mb-1">Time Format</label>
            <select
              value={timeFormat}
              onChange={(e) => setTimeFormat(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface border border-outline-variant/60 text-primary"
            >
              <option value="12h">12-Hour</option>
              <option value="24h">24-Hour</option>
            </select>
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low">
            <div>
              <span className="font-label-md text-label-md text-primary block">Quiet Hours</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                {quietStart} → {quietEnd}
              </span>
            </div>
            <input
              type="checkbox"
              checked={quietHoursEnabled}
              onChange={(e) => setQuietHoursEnabled(e.target.checked)}
              className="w-5 h-5 accent-primary cursor-pointer"
            />
          </div>
        </div>
      </GlassCard>

      {/* Section 4: Data & Danger Zone */}
      <GlassCard className="p-space-lg flex flex-col gap-4 border-l-4 border-l-tertiary">
        <div>
          <span className="font-label-sm text-label-sm text-tertiary uppercase tracking-widest font-bold">
            Module 04 • Vault Operations
          </span>
          <h2 className="font-headline-md text-headline-md text-primary">Backup &amp; Workspace Reset</h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-surface-container-low">
          <div>
            <span className="font-label-md text-label-md text-primary font-bold block">Export Complete Vault (JSON)</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              Download all tasks, habits, goals, notes, finances, events, and health logs.
            </span>
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="px-4 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/40 text-primary font-label-md text-label-md hover:bg-surface-container"
          >
            Export Now
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-error-container/30">
          <div>
            <span className="font-label-md text-label-md text-tertiary font-bold block">Reset Workspace Data</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              Clears current records and restores the curated LifeOS starter workspace.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="px-4 py-2 rounded-lg bg-tertiary text-on-tertiary font-label-md text-label-md hover:bg-tertiary-container"
          >
            Reset Workspace
          </button>
        </div>
      </GlassCard>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleReset}
        title="Reset Workspace"
        description="This will replace your current tasks, habits, goals, notes, and finance entries with the fresh starter workspace. Continue?"
        confirmLabel="Reset Workspace"
      />
    </div>
  );
}
