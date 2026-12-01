import React, { useMemo, useState } from 'react';
import { Coffee, Pause, Play, RotateCcw, Settings2, Sparkles, Timer } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { PomodoroMode, useApp } from '../../context/AppContext';
import { formatShortDate, getLastNDays, toLocalDateString } from '../../utils/date';

export const PomodoroModule: React.FC = () => {
  const { state, updateState, pomodoro, pushToast } = useApp();
  const today = toLocalDateString();

  const [showConfig, setShowConfig] = useState(false);
  const [focusMins, setFocusMins] = useState(String(state.pomodoroSettings.focusMinutes));
  const [shortMins, setShortMins] = useState(String(state.pomodoroSettings.shortBreakMinutes));
  const [longMins, setLongMins] = useState(String(state.pomodoroSettings.longBreakMinutes));

  const totalSecs =
    pomodoro.mode === 'focus'
      ? state.pomodoroSettings.focusMinutes * 60
      : pomodoro.mode === 'shortBreak'
      ? state.pomodoroSettings.shortBreakMinutes * 60
      : state.pomodoroSettings.longBreakMinutes * 60;

  const progressPct = totalSecs > 0 ? Math.round(((totalSecs - pomodoro.secondsLeft) / totalSecs) * 100) : 0;

  const mins = Math.floor(pomodoro.secondsLeft / 60);
  const secs = pomodoro.secondsLeft % 60;

  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progressPct / 100) * circumference;

  const todaySessions = useMemo(
    () => state.pomodoroSessions.filter((s) => s.date === today && s.mode === 'focus'),
    [state.pomodoroSessions, today]
  );

  const todayFocusMins = todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  const focusChartData = useMemo(() => {
    return getLastNDays(7, today).map((d) => {
      const m = state.pomodoroSessions
        .filter((s) => s.date === d && s.mode === 'focus')
        .reduce((acc, s) => acc + s.durationMinutes, 0);
      return { date: formatShortDate(d), minutes: m };
    });
  }, [state.pomodoroSessions, today]);

  const saveDurations = (e: React.FormEvent) => {
    e.preventDefault();
    const f = Math.max(1, Math.min(180, parseInt(focusMins, 10) || 25));
    const s = Math.max(1, Math.min(60, parseInt(shortMins, 10) || 5));
    const l = Math.max(1, Math.min(90, parseInt(longMins, 10) || 15));
    updateState((prev) => ({
      ...prev,
      pomodoroSettings: { focusMinutes: f, shortBreakMinutes: s, longBreakMinutes: l },
    }));
    setShowConfig(false);
    pushToast('Timer durations updated', `${f}m focus / ${s}m short / ${l}m long`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Pomodoro Focus Timer</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Runs continuously in the background while you navigate across the app.
          </p>
        </div>
        <button
          onClick={() => {
            setFocusMins(String(state.pomodoroSettings.focusMinutes));
            setShortMins(String(state.pomodoroSettings.shortBreakMinutes));
            setLongMins(String(state.pomodoroSettings.longBreakMinutes));
            setShowConfig((o) => !o);
          }}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold inline-flex items-center gap-2 self-start cursor-pointer"
        >
          <Settings2 className="w-4 h-4" /> Custom Durations
        </button>
      </div>

      {showConfig && (
        <form onSubmit={saveDurations} className="glass-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold mb-1">Focus (mins)</label>
            <input
              type="number"
              min={1}
              max={180}
              value={focusMins}
              onChange={(e) => setFocusMins(e.target.value)}
              className="input-field w-full text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Short Break (mins)</label>
            <input
              type="number"
              min={1}
              max={60}
              value={shortMins}
              onChange={(e) => setShortMins(e.target.value)}
              className="input-field w-full text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Long Break (mins)</label>
            <input
              type="number"
              min={1}
              max={90}
              value={longMins}
              onChange={(e) => setLongMins(e.target.value)}
              className="input-field w-full text-sm"
            />
          </div>
          <button type="submit" className="accent-btn py-2.5 px-4 rounded-xl text-xs font-bold cursor-pointer">
            Apply Durations
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timer Dial */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center space-y-6">
          <div className="flex gap-1.5 bg-white/5 p-1 rounded-2xl">
            {(
              [
                { id: 'focus', label: 'Focus' },
                { id: 'shortBreak', label: 'Short Break' },
                { id: 'longBreak', label: 'Long Break' },
              ] as { id: PomodoroMode; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                onClick={() => pomodoro.switchMode(m.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  pomodoro.mode === m.id ? 'accent-btn' : 'text-[var(--text-secondary)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="relative w-56 h-56 flex items-center justify-center">
            <svg className="w-56 h-56 -rotate-90" viewBox="0 0 210 210">
              <circle
                cx="105"
                cy="105"
                r={radius}
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="12"
                fill="none"
              />
              <circle
                cx="105"
                cy="105"
                r={radius}
                stroke="var(--accent-primary)"
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-xs uppercase tracking-widest font-bold" style={{ color: 'var(--text-muted)' }}>
                {pomodoro.mode === 'focus' ? 'Deep Work' : 'Recharge'}
              </div>
              <div className="text-5xl font-extrabold font-mono tracking-tight mt-1">
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </div>
            </div>
          </div>

          <input
            type="text"
            value={pomodoro.subject}
            onChange={(e) => pomodoro.setSubject(e.target.value)}
            placeholder="Optional: what are you focusing on? (auto-logs study time)"
            className="input-field w-full max-w-sm text-xs text-center"
          />

          <div className="flex items-center gap-3">
            {pomodoro.isRunning ? (
              <button
                onClick={pomodoro.pause}
                className="px-6 py-3 rounded-2xl text-sm font-bold bg-amber-500/25 border border-amber-400/40 text-amber-200 inline-flex items-center gap-2 cursor-pointer"
              >
                <Pause className="w-4 h-4" /> Pause
              </button>
            ) : (
              <button
                onClick={pomodoro.start}
                className="accent-btn px-7 py-3 rounded-2xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" /> {pomodoro.secondsLeft < totalSecs ? 'Resume' : 'Start Focus'}
              </button>
            )}
            <button
              onClick={pomodoro.reset}
              className="p-3 rounded-2xl bg-white/10 hover:bg-white/15 cursor-pointer"
              title="Reset timer"
              aria-label="Reset timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Focus Statistics & History */}
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                <Timer className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                <span>TODAY&apos;S SESSIONS</span>
              </div>
              <div className="text-3xl font-extrabold mt-2">{todaySessions.length}</div>
              <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                {todayFocusMins} mins focused today
              </div>
            </div>
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>ALL-TIME FOCUS</span>
              </div>
              <div className="text-3xl font-extrabold mt-2">
                {state.pomodoroSessions.filter((s) => s.mode === 'focus').length}
              </div>
              <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                Completed focus blocks
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <h3 className="font-bold text-sm mb-3">7-Day Focus Minutes</h3>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={focusChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} unit="m" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="minutes" name="Focus Minutes" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-2.5">
            <h3 className="font-bold text-sm">Completed Session History</h3>
            {state.pomodoroSessions.length === 0 ? (
              <p className="text-xs p-3 rounded-xl bg-white/5" style={{ color: 'var(--text-muted)' }}>
                Complete your first focus session to see it logged here.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {state.pomodoroSessions.slice(0, 10).map((s) => (
                  <div key={s.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-white/5">
                    <div className="flex items-center gap-2">
                      {s.mode === 'focus' ? (
                        <Timer className="w-3.5 h-3.5 text-indigo-300" />
                      ) : (
                        <Coffee className="w-3.5 h-3.5 text-emerald-300" />
                      )}
                      <span className="font-semibold">
                        {s.mode === 'focus' ? 'Focus' : 'Break'} ({s.durationMinutes}m)
                        {s.subject ? ` — ${s.subject}` : ''}
                      </span>
                    </div>
                    <span style={{ color: 'var(--text-muted)' }}>{formatShortDate(s.date)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
