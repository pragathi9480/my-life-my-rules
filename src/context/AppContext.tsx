import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActiveTheme,
  AppState,
  NavSection,
  PomodoroSession,
  ThemePreference,
} from '../types';
import { loadLocalState, saveLocalState } from '../services/storageAdapter';
import { resolveActiveTheme } from '../utils/theme';
import { evaluateAchievements } from '../utils/rewards';
import { toLocalDateString, uid } from '../utils/date';

export type PomodoroMode = 'focus' | 'shortBreak' | 'longBreak';

interface ToastItem {
  id: string;
  title: string;
  subtitle?: string;
  kind: 'info' | 'success' | 'achievement' | 'warning';
}

interface PomodoroRuntime {
  mode: PomodoroMode;
  secondsLeft: number;
  isRunning: boolean;
  subject: string;
  sessionCountToday: number;
  start: () => void;
  pause: () => void;
  reset: () => void;
  switchMode: (mode: PomodoroMode) => void;
  setSubject: (subject: string) => void;
}

interface AppContextValue {
  state: AppState;
  updateState: (updater: (prev: AppState) => AppState) => void;
  replaceState: (next: AppState) => void;
  activeTheme: ActiveTheme;
  setThemePreference: (pref: ThemePreference) => void;
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  toasts: ToastItem[];
  pushToast: (title: string, subtitle?: string, kind?: ToastItem['kind']) => void;
  dismissToast: (id: string) => void;
  pomodoro: PomodoroRuntime;
  storageError: string | null;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadLocalState());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [clockTick, setClockTick] = useState<number>(() => Date.now());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [storageError, setStorageError] = useState<string | null>(null);

  // Persistent Pomodoro runtime across navigation
  const [pomoMode, setPomoMode] = useState<PomodoroMode>('focus');
  const [pomoSecondsLeft, setPomoSecondsLeft] = useState<number>(
    () => loadLocalState().pomodoroSettings.focusMinutes * 60
  );
  const [pomoRunning, setPomoRunning] = useState<boolean>(false);
  const [pomoSubject, setPomoSubject] = useState<string>('');
  const pomoEndTimestampRef = useRef<number | null>(null);

  const pushToast = useCallback(
    (title: string, subtitle?: string, kind: ToastItem['kind'] = 'info') => {
      const id = uid('toast');
      setToasts((prev) => [...prev, { id, title, subtitle, kind }].slice(-4));
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Automatic time-based theme ticker (every 30s, zero page reload, zero flicker)
  useEffect(() => {
    const interval = setInterval(() => {
      setClockTick(Date.now());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const activeTheme = useMemo(
    () => resolveActiveTheme(state.themePreference, new Date(clockTick)),
    [state.themePreference, clockTick]
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme);
  }, [activeTheme]);

  // Persist state on changes
  useEffect(() => {
    const res = saveLocalState(state);
    if (!res.ok) {
      setStorageError(res.error ?? 'Failed to save data locally');
    } else {
      setStorageError(null);
    }
  }, [state]);

  const updateState = useCallback(
    (updater: (prev: AppState) => AppState) => {
      setState((prev) => {
        const draft = updater(prev);
        const { nextAchievements, newlyUnlocked } = evaluateAchievements(draft);
        if (newlyUnlocked.length > 0) {
          setTimeout(() => {
            newlyUnlocked.forEach((title) => {
              pushToast(`Achievement Unlocked: ${title}`, 'Check Achievements & Rewards!', 'achievement');
            });
          }, 50);
          return { ...draft, achievements: nextAchievements };
        }
        return draft;
      });
    },
    [pushToast]
  );

  const replaceState = useCallback((next: AppState) => {
    const { nextAchievements } = evaluateAchievements(next);
    setState({ ...next, achievements: nextAchievements });
  }, []);

  const setThemePreference = useCallback(
    (pref: ThemePreference) => {
      updateState((prev) => ({ ...prev, themePreference: pref }));
    },
    [updateState]
  );

  const getModeDurationSeconds = useCallback(
    (mode: PomodoroMode, settings = state.pomodoroSettings) => {
      if (mode === 'focus') return settings.focusMinutes * 60;
      if (mode === 'shortBreak') return settings.shortBreakMinutes * 60;
      return settings.longBreakMinutes * 60;
    },
    [state.pomodoroSettings]
  );

  const switchPomoMode = useCallback(
    (mode: PomodoroMode) => {
      setPomoRunning(false);
      pomoEndTimestampRef.current = null;
      setPomoMode(mode);
      setPomoSecondsLeft(getModeDurationSeconds(mode));
    },
    [getModeDurationSeconds]
  );

  const startPomo = useCallback(() => {
    if (pomoRunning) return;
    pomoEndTimestampRef.current = Date.now() + pomoSecondsLeft * 1000;
    setPomoRunning(true);
  }, [pomoRunning, pomoSecondsLeft]);

  const pausePomo = useCallback(() => {
    if (!pomoRunning) return;
    if (pomoEndTimestampRef.current) {
      const rem = Math.max(0, Math.ceil((pomoEndTimestampRef.current - Date.now()) / 1000));
      setPomoSecondsLeft(rem);
    }
    pomoEndTimestampRef.current = null;
    setPomoRunning(false);
  }, [pomoRunning]);

  const resetPomo = useCallback(() => {
    setPomoRunning(false);
    pomoEndTimestampRef.current = null;
    setPomoSecondsLeft(getModeDurationSeconds(pomoMode));
  }, [getModeDurationSeconds, pomoMode]);

  // Keep seconds synced when pomodoro settings change while idle
  useEffect(() => {
    if (!pomoRunning && pomoEndTimestampRef.current === null) {
      setPomoSecondsLeft(getModeDurationSeconds(pomoMode));
    }
  }, [state.pomodoroSettings, pomoMode, pomoRunning, getModeDurationSeconds]);

  // Accurate wall-clock Pomodoro interval so tab switching or route navigation never breaks timing
  useEffect(() => {
    if (!pomoRunning) return;
    const id = setInterval(() => {
      if (!pomoEndTimestampRef.current) return;
      const remaining = Math.ceil((pomoEndTimestampRef.current - Date.now()) / 1000);
      if (remaining <= 0) {
        clearInterval(id);
        pomoEndTimestampRef.current = null;
        setPomoRunning(false);

        const mins =
          pomoMode === 'focus'
            ? state.pomodoroSettings.focusMinutes
            : pomoMode === 'shortBreak'
            ? state.pomodoroSettings.shortBreakMinutes
            : state.pomodoroSettings.longBreakMinutes;

        const session: PomodoroSession = {
          id: uid('pomo'),
          mode: pomoMode,
          durationMinutes: mins,
          subject: pomoSubject.trim() || undefined,
          completedAt: new Date().toISOString(),
          date: toLocalDateString(),
        };

        updateState((prev) => ({
          ...prev,
          pomodoroSessions: [session, ...prev.pomodoroSessions],
          studySessions:
            pomoMode === 'focus' && pomoSubject.trim()
              ? [
                  {
                    id: uid('st_pomo'),
                    subjectName: pomoSubject.trim(),
                    category: 'Education',
                    minutes: mins,
                    date: toLocalDateString(),
                    notes: 'Logged from Pomodoro Focus Timer',
                  },
                  ...prev.studySessions,
                ]
              : prev.studySessions,
        }));

        if (
          state.profile.notificationsEnabled &&
          typeof Notification !== 'undefined' &&
          Notification.permission === 'granted'
        ) {
          try {
            new Notification('MY LIFE, MY RULES — Pomodoro Complete', {
              body:
                pomoMode === 'focus'
                  ? `Great job! ${mins} min focus session finished. Time for a break.`
                  : 'Break finished! Ready for your next focus session?',
            });
          } catch {
            // Ignore notification errors on restricted environments
          }
        }

        pushToast(
          pomoMode === 'focus' ? 'Focus session complete!' : 'Break complete!',
          pomoMode === 'focus' ? `${mins} minutes logged to your focus history.` : 'Ready to focus again.',
          'success'
        );

        const nextMode: PomodoroMode = pomoMode === 'focus' ? 'shortBreak' : 'focus';
        setPomoMode(nextMode);
        setPomoSecondsLeft(getModeDurationSeconds(nextMode));
      } else {
        setPomoSecondsLeft(remaining);
      }
    }, 400);
    return () => clearInterval(id);
  }, [
    pomoRunning,
    pomoMode,
    pomoSubject,
    state.pomodoroSettings,
    state.profile.notificationsEnabled,
    updateState,
    pushToast,
    getModeDurationSeconds,
  ]);

  const todayStr = toLocalDateString();
  const sessionCountToday = useMemo(
    () => state.pomodoroSessions.filter((s) => s.date === todayStr && s.mode === 'focus').length,
    [state.pomodoroSessions, todayStr]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      updateState,
      replaceState,
      activeTheme,
      setThemePreference,
      activeSection,
      setActiveSection,
      toasts,
      pushToast,
      dismissToast,
      storageError,
      pomodoro: {
        mode: pomoMode,
        secondsLeft: pomoSecondsLeft,
        isRunning: pomoRunning,
        subject: pomoSubject,
        sessionCountToday,
        start: startPomo,
        pause: pausePomo,
        reset: resetPomo,
        switchMode: switchPomoMode,
        setSubject: setPomoSubject,
      },
    }),
    [
      state,
      updateState,
      replaceState,
      activeTheme,
      setThemePreference,
      activeSection,
      toasts,
      pushToast,
      dismissToast,
      storageError,
      pomoMode,
      pomoSecondsLeft,
      pomoRunning,
      pomoSubject,
      sessionCountToday,
      startPomo,
      pausePomo,
      resetPomo,
      switchPomoMode,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
