import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { apiRequest } from '../utils/api';

const PomodoroContext = createContext(null);
const TIMER_STORAGE_KEY = 'lifeos_pomodoro_state';

function playCompletionChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.001, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.75);
    });
  } catch {
    // ignore audio restriction
  }
}

export function PomodoroProvider({ children }) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const pomPrefs = user?.preferences?.pomodoro || {
    workDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
    autoStartBreaks: false,
  };

  const getModeSeconds = useCallback(
    (m) => {
      if (m === 'short_break') return (pomPrefs.shortBreakDuration || 5) * 60;
      if (m === 'long_break') return (pomPrefs.longBreakDuration || 15) * 60;
      return (pomPrefs.workDuration || 25) * 60;
    },
    [pomPrefs.workDuration, pomPrefs.shortBreakDuration, pomPrefs.longBreakDuration]
  );

  const [mode, setMode] = useState('work');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [linkedTask, setLinkedTask] = useState(null);
  const [sessionsToday, setSessionsToday] = useState([]);
  const completingRef = useRef(false);

  // Recover active timer from LocalStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(TIMER_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.mode) setMode(parsed.mode);
        if (parsed.linkedTask) setLinkedTask(parsed.linkedTask);
        if (parsed.isRunning && parsed.endTimestamp) {
          const rem = Math.max(0, Math.round((parsed.endTimestamp - Date.now()) / 1000));
          setSecondsLeft(rem);
          setIsRunning(rem > 0);
        } else if (typeof parsed.secondsLeft === 'number') {
          setSecondsLeft(parsed.secondsLeft);
        }
      }
    } catch {
      // ignore parse errors
    }
  }, []);

  // Sync default duration when user preferences update and timer is idle
  useEffect(() => {
    if (!isRunning && !localStorage.getItem(TIMER_STORAGE_KEY)) {
      setSecondsLeft(getModeSeconds(mode));
    }
  }, [getModeSeconds, mode, isRunning]);

  const loadSessions = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiRequest('/focus-sessions');
      setSessionsToday(res.data || []);
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const completeSession = useCallback(
    async (completedMode) => {
      if (completingRef.current) return;
      completingRef.current = true;
      playCompletionChime();
      const durationMinutes = Math.round(getModeSeconds(completedMode) / 60);

      try {
        await apiRequest('/focus-sessions', {
          method: 'POST',
          body: JSON.stringify({
            sessionType: completedMode,
            durationMinutes,
            taskId: linkedTask?._id || null,
            taskTitle: linkedTask?.title || (completedMode === 'work' ? 'Deep Focus Block' : 'Restorative Break'),
          }),
        });
        await loadSessions();
        showToast(
          completedMode === 'work'
            ? `Focus block (${durationMinutes}m) logged to your workspace.`
            : 'Break complete. Ready to resume intention.'
        );
      } catch {
        // ignore
      } finally {
        localStorage.removeItem(TIMER_STORAGE_KEY);
        setIsRunning(false);
        const nextMode = completedMode === 'work' ? 'short_break' : 'work';
        setMode(nextMode);
        setSecondsLeft(getModeSeconds(nextMode));
        document.title = 'LifeOS — Personal Life Organizer';
        completingRef.current = false;
      }
    },
    [getModeSeconds, linkedTask, loadSessions, showToast]
  );

  // Countdown tick
  useEffect(() => {
    if (!isRunning) {
      document.title = 'LifeOS — Personal Life Organizer';
      return;
    }

    const endTs = Date.now() + secondsLeft * 1000;
    localStorage.setItem(
      TIMER_STORAGE_KEY,
      JSON.stringify({ mode, secondsLeft, isRunning: true, endTimestamp: endTs, linkedTask })
    );

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        const next = prev - 1;
        const mm = String(Math.floor(Math.max(0, next) / 60)).padStart(2, '0');
        const ss = String(Math.max(0, next) % 60).padStart(2, '0');
        document.title = `${mm}:${ss} • LifeOS Focus`;
        if (next <= 0) {
          clearInterval(interval);
          completeSession(mode);
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, mode, linkedTask, completeSession]);

  const startTimer = useCallback((taskObj = null) => {
    if (taskObj) setLinkedTask(taskObj);
    setIsRunning(true);
  }, []);

  const pauseTimer = useCallback(() => {
    setIsRunning(false);
    localStorage.setItem(
      TIMER_STORAGE_KEY,
      JSON.stringify({ mode, secondsLeft, isRunning: false, endTimestamp: null, linkedTask })
    );
  }, [mode, secondsLeft, linkedTask]);

  const resetTimer = useCallback(
    (targetMode = mode) => {
      setIsRunning(false);
      setMode(targetMode);
      setSecondsLeft(getModeSeconds(targetMode));
      localStorage.removeItem(TIMER_STORAGE_KEY);
      document.title = 'LifeOS — Personal Life Organizer';
    },
    [mode, getModeSeconds]
  );

  const switchMode = useCallback(
    (nextMode) => {
      setIsRunning(false);
      setMode(nextMode);
      setSecondsLeft(getModeSeconds(nextMode));
      localStorage.removeItem(TIMER_STORAGE_KEY);
    },
    [getModeSeconds]
  );

  const logManualSession = useCallback(
    async (minutes, title = 'Deep Work Session') => {
      await apiRequest('/focus-sessions', {
        method: 'POST',
        body: JSON.stringify({
          sessionType: 'work',
          durationMinutes: Number(minutes) || 25,
          taskId: linkedTask?._id || null,
          taskTitle: title,
        }),
      });
      await loadSessions();
      showToast(`Logged ${minutes}m focus session.`);
    },
    [linkedTask, loadSessions, showToast]
  );

  return (
    <PomodoroContext.Provider
      value={{
        mode,
        secondsLeft,
        totalSeconds: getModeSeconds(mode),
        isRunning,
        linkedTask,
        setLinkedTask,
        sessionsToday,
        startTimer,
        pauseTimer,
        resetTimer,
        switchMode,
        logManualSession,
        loadSessions,
      }}
    >
      {children}
    </PomodoroContext.Provider>
  );
}

export function usePomodoro() {
  return useContext(PomodoroContext);
}
