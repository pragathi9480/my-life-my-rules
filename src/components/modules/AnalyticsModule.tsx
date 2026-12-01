import React, { useMemo, useState } from 'react';
import { BarChart3, Info } from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { ACHIEVEMENT_CATALOG } from '../../data/defaults';
import { formatShortDate, getLastNDays, isHabitScheduledOnDate, toLocalDateString } from '../../utils/date';

export const AnalyticsModule: React.FC = () => {
  const { state } = useApp();
  const today = toLocalDateString();
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const dayCount = period === 'weekly' ? 7 : 30;
  const days = useMemo(() => getLastNDays(dayCount, today), [dayCount, today]);
  const cur = state.profile.currencySymbol || '$';

  // Real habit completion %
  const habitSummary = useMemo(() => {
    let scheduled = 0;
    let done = 0;
    days.forEach((d) => {
      state.habits.forEach((h) => {
        if (h.createdAt <= d && isHabitScheduledOnDate(h.scheduleType, h.daysOfWeek, d)) {
          scheduled++;
          if (h.completedDates.includes(d)) done++;
        }
      });
    });
    return {
      pct: scheduled > 0 ? Math.round((done / scheduled) * 100) : 0,
      done,
    };
  }, [state.habits, days]);

  // Real study hours
  const studyHours = useMemo(() => {
    const daySet = new Set(days);
    const mins = state.studySessions
      .filter((s) => daySet.has(s.date))
      .reduce((acc, s) => acc + s.minutes, 0);
    return Number((mins / 60).toFixed(1));
  }, [state.studySessions, days]);

  // Real steps & water
  const stepStats = useMemo(() => {
    const daySet = new Set(days);
    const entries = state.stepEntries.filter((s) => daySet.has(s.date));
    const total = entries.reduce((acc, s) => acc + s.steps, 0);
    return {
      total,
      avg: entries.length > 0 ? Math.round(total / entries.length) : 0,
      daysLogged: entries.length,
    };
  }, [state.stepEntries, days]);

  const waterStats = useMemo(() => {
    const daySet = new Set(days);
    const entries = state.waterEntries.filter((w) => daySet.has(w.date));
    const totalMl = entries.reduce((acc, w) => acc + w.amountMl, 0);
    return {
      avgLitres: entries.length > 0 ? (totalMl / entries.length / 1000).toFixed(2) : '0.00',
      daysLogged: entries.length,
    };
  }, [state.waterEntries, days]);

  // Real workouts
  const workoutStats = useMemo(() => {
    const daySet = new Set(days);
    const list = state.workoutEntries.filter((w) => daySet.has(w.date));
    return {
      count: list.length,
      minutes: list.reduce((a, b) => a + b.durationMinutes, 0),
    };
  }, [state.workoutEntries, days]);

  // Real finance
  const financeStats = useMemo(() => {
    const daySet = new Set(days);
    const txs = state.transactions.filter((t) => daySet.has(t.date));
    const income = txs.filter((t) => t.type === 'income').reduce((a, b) => a + b.amount, 0);
    const expense = txs.filter((t) => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
    return { income, expense, count: txs.length };
  }, [state.transactions, days]);

  // Combined real timeline chart
  const combinedSeries = useMemo(() => {
    return days.map((d) => {
      const steps = state.stepEntries.find((s) => s.date === d)?.steps ?? 0;
      const studyMins = state.studySessions
        .filter((s) => s.date === d)
        .reduce((a, b) => a + b.minutes, 0);
      const focusMins = state.pomodoroSessions
        .filter((p) => p.date === d && p.mode === 'focus')
        .reduce((a, b) => a + b.durationMinutes, 0);
      const habitsDone = state.habits.filter((h) => h.completedDates.includes(d)).length;
      return {
        date: formatShortDate(d),
        steps,
        studyMins,
        focusMins,
        habitsDone,
      };
    });
  }, [days, state.stepEntries, state.studySessions, state.pomodoroSessions, state.habits]);

  const hasAnyStepData = state.stepEntries.length > 0;
  const hasAnyFocusOrStudy = state.studySessions.length > 0 || state.pomodoroSessions.length > 0;
  const completedGoals = state.lifeGoals.filter((g) => g.completed).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Progress &amp; Analytics</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Genuine insights computed strictly from your saved activity — zero fabricated history.
          </p>
        </div>

        <div className="flex gap-1.5 glass-card p-1 rounded-2xl self-start">
          {(['weekly', 'monthly'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                period === p ? 'accent-btn' : 'text-[var(--text-secondary)]'
              }`}
            >
              {p} Report ({p === 'weekly' ? '7D' : '30D'})
            </button>
          ))}
        </div>
      </div>

      {/* KPI Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
            Habit Completion
          </div>
          <div className="text-2xl font-extrabold mt-2">{habitSummary.pct}%</div>
          <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            {habitSummary.done} check-ins in {dayCount} days
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
            Study &amp; Focus
          </div>
          <div className="text-2xl font-extrabold mt-2">{studyHours} hrs</div>
          <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            {state.pomodoroSessions.filter((p) => p.mode === 'focus').length} total Pomodoro blocks
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
            Fitness &amp; Hydration
          </div>
          <div className="text-2xl font-extrabold mt-2">{stepStats.avg.toLocaleString()} steps/day</div>
          <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            {waterStats.avgLitres}L avg water • {workoutStats.count} workouts ({workoutStats.minutes}m)
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
            Goals &amp; Achievements
          </div>
          <div className="text-2xl font-extrabold mt-2">
            {completedGoals}/{state.lifeGoals.length} Goals
          </div>
          <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            {state.achievements.awardedMilestoneIds.length}/{ACHIEVEMENT_CATALOG.length} badges • {state.achievements.points} pts
          </div>
        </div>
      </div>

      {/* Finance & Weight summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-card rounded-2xl p-5 space-y-2">
          <h3 className="font-bold text-base">{period === 'weekly' ? '7-Day' : '30-Day'} Finance Summary</h3>
          {financeStats.count === 0 ? (
            <div className="p-4 rounded-xl bg-white/5 text-xs flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
              <Info className="w-4 h-4 shrink-0" />
              No financial transactions logged in this period yet.
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-emerald-500/10">
                <div style={{ color: 'var(--text-muted)' }}>Income</div>
                <div className="text-base font-extrabold text-emerald-300">{cur}{financeStats.income.toFixed(2)}</div>
              </div>
              <div className="p-3 rounded-xl bg-rose-500/10">
                <div style={{ color: 'var(--text-muted)' }}>Expenses</div>
                <div className="text-base font-extrabold text-rose-300">{cur}{financeStats.expense.toFixed(2)}</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5">
                <div style={{ color: 'var(--text-muted)' }}>Net</div>
                <div className="text-base font-extrabold">{cur}{(financeStats.income - financeStats.expense).toFixed(2)}</div>
              </div>
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-2">
          <h3 className="font-bold text-base">Weight &amp; Dream Book Snapshot</h3>
          <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
            <div className="p-3 rounded-xl bg-white/5">
              <div style={{ color: 'var(--text-muted)' }}>Latest Weight</div>
              <div className="text-base font-extrabold">
                {state.weightEntries.length > 0
                  ? `${state.weightEntries[0].weight} ${state.profile.weightUnit}`
                  : 'Not logged yet'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-purple-500/10">
              <div style={{ color: 'var(--text-muted)' }}>Dream Book</div>
              <div className="text-base font-extrabold text-purple-200">
                {state.dreamBook.dreams.filter((d) => d.status === 'Achieved').length} / {state.dreamBook.dreams.length} achieved
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 font-bold text-base">
            <BarChart3 className="w-5 h-5 text-amber-300" />
            <span>Steps Trend ({dayCount} Days)</span>
          </div>
          {!hasAnyStepData ? (
            <div className="h-56 flex items-center justify-center text-xs p-6 text-center" style={{ color: 'var(--text-muted)' }}>
              No step counts logged yet. Visit Health &amp; Fitness to enter your daily steps.
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={combinedSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="steps" name="Steps" fill="#f59e0b" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 font-bold text-base">
            <BarChart3 className="w-5 h-5 text-indigo-300" />
            <span>Study &amp; Focus Minutes ({dayCount} Days)</span>
          </div>
          {!hasAnyFocusOrStudy ? (
            <div className="h-56 flex items-center justify-center text-xs p-6 text-center" style={{ color: 'var(--text-muted)' }}>
              No study or Pomodoro sessions logged yet. Start a focus session or log study hours to see trends here.
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={combinedSeries}>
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
                  <Line type="monotone" dataKey="studyMins" name="Study Mins" stroke="#a855f7" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="focusMins" name="Pomodoro Mins" stroke="#38bdf8" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
