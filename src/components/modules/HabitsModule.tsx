import React, { useMemo, useState } from 'react';
import {
  Check,
  Edit2,
  Flame,
  Plus,
  Trash2,
  AlertCircle,
  Calendar as CalIcon,
  Award,
  X,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { Habit } from '../../types';
import {
  computeHabitStreak,
  formatShortDate,
  getLastNDays,
  isHabitScheduledOnDate,
  toLocalDateString,
  uid,
} from '../../utils/date';
import { ConfirmModal } from '../ConfirmModal';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const COLORS = ['#f59e0b', '#38bdf8', '#10b981', '#8b5cf6', '#ec4899', '#6366f1', '#a855f7', '#fb7185'];

export const HabitsModule: React.FC = () => {
  const { state, updateState, pushToast } = useApp();
  const today = toLocalDateString();

  const [selectedDate, setSelectedDate] = useState(today);
  const [chartRange, setChartRange] = useState<'7' | '30'>('7');
  const [formOpen, setFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Habit | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Routine');
  const [scheduleType, setScheduleType] = useState<'daily' | 'selected'>('daily');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([1, 2, 3, 4, 5]);
  const [color, setColor] = useState(COLORS[3]);

  const openCreate = () => {
    setEditingHabit(null);
    setTitle('');
    setCategory('Routine');
    setScheduleType('daily');
    setDaysOfWeek([1, 2, 3, 4, 5]);
    setColor(COLORS[Math.floor(Math.random() * COLORS.length)]);
    setFormOpen(true);
  };

  const openEdit = (h: Habit) => {
    setEditingHabit(h);
    setTitle(h.title);
    setCategory(h.category);
    setScheduleType(h.scheduleType);
    setDaysOfWeek(h.daysOfWeek);
    setColor(h.color);
    setFormOpen(true);
  };

  const saveHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const effectiveDays = scheduleType === 'daily' ? [0, 1, 2, 3, 4, 5, 6] : daysOfWeek;
    if (scheduleType === 'selected' && effectiveDays.length === 0) {
      pushToast('Select at least one day', 'Choose scheduled days for this habit.', 'warning');
      return;
    }

    if (editingHabit) {
      updateState((prev) => ({
        ...prev,
        habits: prev.habits.map((h) =>
          h.id === editingHabit.id
            ? {
                ...h,
                title: title.trim(),
                category: category.trim() || 'General',
                scheduleType,
                daysOfWeek: effectiveDays,
                color,
              }
            : h
        ),
      }));
      pushToast('Habit updated', title.trim(), 'success');
    } else {
      const newHabit: Habit = {
        id: uid('hab'),
        title: title.trim(),
        category: category.trim() || 'General',
        scheduleType,
        daysOfWeek: effectiveDays,
        completedDates: [],
        color,
        createdAt: today,
      };
      updateState((prev) => ({ ...prev, habits: [...prev.habits, newHabit] }));
      pushToast('Habit added', title.trim(), 'success');
    }
    setFormOpen(false);
  };

  const toggleDateCompletion = (habitId: string, dateStr: string) => {
    updateState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(dateStr);
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== dateStr)
            : [...h.completedDates, dateStr],
        };
      }),
    }));
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    updateState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== deleteTarget.id),
    }));
    pushToast('Habit removed', deleteTarget.title, 'info');
    setDeleteTarget(null);
  };

  const last7Days = useMemo(() => getLastNDays(7, today), [today]);

  const scheduledSelected = useMemo(
    () =>
      state.habits.filter((h) =>
        isHabitScheduledOnDate(h.scheduleType, h.daysOfWeek, selectedDate)
      ),
    [state.habits, selectedDate]
  );

  const completedSelectedCount = scheduledSelected.filter((h) =>
    h.completedDates.includes(selectedDate)
  ).length;

  const selectedPct =
    scheduledSelected.length > 0
      ? Math.round((completedSelectedCount / scheduledSelected.length) * 100)
      : 0;

  // Missed habits yesterday (or today if unselected)
  const yesterday = last7Days[last7Days.length - 2];
  const missedYesterday = useMemo(
    () =>
      state.habits.filter(
        (h) =>
          isHabitScheduledOnDate(h.scheduleType, h.daysOfWeek, yesterday) &&
          !h.completedDates.includes(yesterday)
      ),
    [state.habits, yesterday]
  );

  // Weekly / Monthly chart data
  const chartData = useMemo(() => {
    const days = getLastNDays(chartRange === '7' ? 7 : 30, today);
    return days.map((d) => {
      const scheduled = state.habits.filter((h) =>
        isHabitScheduledOnDate(h.scheduleType, h.daysOfWeek, d)
      );
      const done = scheduled.filter((h) => h.completedDates.includes(d)).length;
      const pct = scheduled.length > 0 ? Math.round((done / scheduled.length) * 100) : 0;
      return {
        date: formatShortDate(d),
        completed: done,
        pct,
      };
    });
  }, [state.habits, chartRange, today]);

  // Overall consistency across last 30 days
  const consistencyStats = useMemo(() => {
    const days30 = getLastNDays(30, today);
    let totalScheduled = 0;
    let totalDone = 0;
    days30.forEach((d) => {
      state.habits.forEach((h) => {
        if (h.createdAt <= d && isHabitScheduledOnDate(h.scheduleType, h.daysOfWeek, d)) {
          totalScheduled++;
          if (h.completedDates.includes(d)) totalDone++;
        }
      });
    });
    const rate = totalScheduled > 0 ? Math.round((totalDone / totalScheduled) * 100) : 0;
    let bestStreak = 0;
    state.habits.forEach((h) => {
      const s = computeHabitStreak(h.completedDates, h.scheduleType, h.daysOfWeek, today);
      if (s.best > bestStreak) bestStreak = s.best;
    });
    return { rate, totalDone, bestStreak };
  }, [state.habits, today]);

  return (
    <div className="space-y-6">
      {/* Header & Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Daily Habits Tracker</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Build steady rituals. All starter habits can be freely edited or deleted.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="accent-btn px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Custom Habit
        </button>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Completion ({selectedDate === today ? 'Today' : formatShortDate(selectedDate)})
          </div>
          <div className="text-3xl font-extrabold mt-2">{selectedPct}%</div>
          <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            {completedSelectedCount} of {scheduledSelected.length} scheduled habits done
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            30-Day Consistency
          </div>
          <div className="text-3xl font-extrabold mt-2">{consistencyStats.rate}%</div>
          <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            {consistencyStats.totalDone} total completions logged
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Best Habit Streak
          </div>
          <div className="text-3xl font-extrabold mt-2 flex items-center gap-2">
            <Flame className="w-7 h-7 text-orange-400" />
            {consistencyStats.bestStreak} days
          </div>
          <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            Keep your chain unbroken!
          </div>
        </div>
      </div>

      {/* Date Strip & Missed Habits Alert */}
      <div className="glass-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold">
            <CalIcon className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
            <span>Select Day to Log</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {last7Days.map((d) => {
              const dt = new Date(`${d}T00:00:00`);
              const isSelected = d === selectedDate;
              return (
                <button
                  key={d}
                  onClick={() => setSelectedDate(d)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    isSelected
                      ? 'accent-btn'
                      : 'bg-white/5 hover:bg-white/10 text-[var(--text-secondary)]'
                  }`}
                >
                  {d === today ? 'Today' : `${WEEKDAYS[dt.getDay()]} ${dt.getDate()}`}
                </button>
              );
            })}
          </div>
        </div>

        {missedYesterday.length > 0 && selectedDate === today && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/25 flex items-start gap-2.5 text-xs">
            <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-amber-200">Missed yesterday: </span>
              <span style={{ color: 'var(--text-secondary)' }}>
                {missedYesterday.map((m) => m.title).join(', ')}. Fresh day today — pick up right where you left off!
              </span>
            </div>
          </div>
        )}

        {/* Habits List */}
        {state.habits.length === 0 ? (
          <div className="text-center py-10 space-y-3">
            <Award className="w-10 h-10 mx-auto opacity-50" />
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              No habits yet. Create your first daily habit to get started!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {state.habits.map((habit) => {
              const isScheduled = isHabitScheduledOnDate(
                habit.scheduleType,
                habit.daysOfWeek,
                selectedDate
              );
              const isDone = habit.completedDates.includes(selectedDate);
              const streak = computeHabitStreak(
                habit.completedDates,
                habit.scheduleType,
                habit.daysOfWeek,
                today
              );

              return (
                <div
                  key={habit.id}
                  className={`p-4 rounded-2xl border transition flex items-center justify-between gap-3 ${
                    isDone
                      ? 'bg-emerald-500/12 border-emerald-400/35'
                      : isScheduled
                      ? 'bg-white/5 border-white/10'
                      : 'bg-white/3 border-white/5 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <button
                      onClick={() => toggleDateCompletion(habit.id, selectedDate)}
                      className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center shrink-0 transition cursor-pointer ${
                        isDone
                          ? 'bg-emerald-500 border-emerald-400 text-white'
                          : 'border-white/30 hover:border-white/60'
                      }`}
                      aria-label={`Toggle ${habit.title}`}
                    >
                      {isDone && <Check className="w-4 h-4" />}
                    </button>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: habit.color }}
                        />
                        <span className={`font-bold text-sm truncate ${isDone ? 'line-through opacity-80' : ''}`}>
                          {habit.title}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        <span>{habit.category}</span>
                        <span>•</span>
                        <span>
                          {habit.scheduleType === 'daily'
                            ? 'Daily'
                            : habit.daysOfWeek.map((d) => WEEKDAYS[d]).join(', ')}
                        </span>
                        {!isScheduled && <span className="text-amber-300">(Rest day)</span>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/8 text-xs font-semibold">
                      <Flame className="w-3.5 h-3.5 text-orange-400" />
                      <span>{streak.current}d</span>
                    </div>
                    <button
                      onClick={() => openEdit(habit)}
                      className="p-1.5 rounded-lg hover:bg-white/10 text-[var(--text-secondary)] cursor-pointer"
                      aria-label={`Edit ${habit.title}`}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(habit)}
                      className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-300 cursor-pointer"
                      aria-label={`Delete ${habit.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Completion Chart */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-bold text-base">Habit Completion Trend</h3>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Daily completion percentage across scheduled habits
            </p>
          </div>
          <div className="flex gap-1.5 bg-white/5 p-1 rounded-xl">
            {(['7', '30'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setChartRange(r)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  chartRange === r ? 'accent-btn' : 'text-[var(--text-secondary)]'
                }`}
              >
                {r} Days
              </button>
            ))}
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} unit="%" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="pct" name="Completion %" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
          <div className="glass-strong rounded-2xl max-w-md w-full p-6 border border-white/15">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">{editingHabit ? 'Edit Habit' : 'New Habit'}</h3>
              <button onClick={() => setFormOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={saveHabit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Habit Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Meditate for 10 mins"
                  className="input-field w-full text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Category
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Routine, Fitness, Study..."
                  className="input-field w-full text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Schedule
                </label>
                <div className="flex gap-2 mb-2">
                  {(['daily', 'selected'] as const).map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setScheduleType(t)}
                      className={`flex-1 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                        scheduleType === t
                          ? 'bg-indigo-500/30 border-indigo-400 text-white'
                          : 'bg-white/5 border-white/10 text-[var(--text-secondary)]'
                      }`}
                    >
                      {t === 'daily' ? 'Every Day' : 'Selected Days'}
                    </button>
                  ))}
                </div>

                {scheduleType === 'selected' && (
                  <div className="flex flex-wrap gap-1.5">
                    {WEEKDAYS.map((day, idx) => {
                      const active = daysOfWeek.includes(idx);
                      return (
                        <button
                          type="button"
                          key={day}
                          onClick={() =>
                            setDaysOfWeek((prev) =>
                              prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
                            )
                          }
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            active ? 'accent-btn' : 'bg-white/8 text-[var(--text-muted)]'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Accent Color
                </label>
                <div className="flex gap-2">
                  {COLORS.map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setColor(c)}
                      className={`w-7 h-7 rounded-full cursor-pointer transition ${
                        color === c ? 'ring-2 ring-white scale-110' : 'opacity-70'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="accent-btn px-5 py-2 rounded-xl text-xs font-bold cursor-pointer">
                  Save Habit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Habit?"
        message={`Are you sure you want to delete "${deleteTarget?.title}" and its completion history?`}
        confirmLabel="Delete Habit"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
