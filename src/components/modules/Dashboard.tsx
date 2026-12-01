import React, { useMemo, useState } from 'react';
import {
  BookHeart,
  Calendar,
  CheckCircle2,
  Droplets,
  Flame,
  Footprints,
  GraduationCap,
  Play,
  Pause,
  Plus,
  Quote,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
  Bell,
  ArrowUpRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DashboardWidgetId } from '../../types';
import { isHabitScheduledOnDate, toLocalDateString } from '../../utils/date';
import { getGreetingForTheme, MOTIVATIONAL_QUOTES, THEME_META } from '../../utils/theme';

const ALL_WIDGETS: { id: DashboardWidgetId; label: string }[] = [
  { id: 'habits', label: 'Habit Completion' },
  { id: 'steps', label: 'Daily Steps' },
  { id: 'water', label: 'Water Intake' },
  { id: 'study', label: 'Study Progress' },
  { id: 'schedule', label: "Today's Schedule" },
  { id: 'tasks', label: "Today's Tasks" },
  { id: 'reminders', label: 'Upcoming Reminders' },
  { id: 'goals', label: 'Current Goals' },
  { id: 'pomodoro', label: 'Pomodoro Shortcut' },
  { id: 'productivity', label: 'Daily Productivity Overview' },
];

export const Dashboard: React.FC = () => {
  const { state, updateState, activeTheme, setActiveSection, pomodoro, pushToast } = useApp();
  const [quoteIdx, setQuoteIdx] = useState(() => new Date().getDate() % MOTIVATIONAL_QUOTES.length);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const today = toLocalDateString();
  const now = new Date();
  const formattedDate = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  // Habits summary
  const todaysHabits = useMemo(
    () => state.habits.filter((h) => isHabitScheduledOnDate(h.scheduleType, h.daysOfWeek, today)),
    [state.habits, today]
  );
  const completedHabitsToday = todaysHabits.filter((h) => h.completedDates.includes(today)).length;
  const habitPct = todaysHabits.length > 0 ? Math.round((completedHabitsToday / todaysHabits.length) * 100) : 0;

  // Steps today
  const stepsToday = state.stepEntries.find((s) => s.date === today)?.steps ?? 0;
  const stepTarget = state.healthSettings.stepTarget || 8000;
  const stepPct = Math.min(100, Math.round((stepsToday / stepTarget) * 100));

  // Water today
  const waterTodayMl = state.waterEntries.find((w) => w.date === today)?.amountMl ?? 0;
  const waterTargetMl = state.healthSettings.waterTargetMl || 2500;
  const waterPct = Math.min(100, Math.round((waterTodayMl / waterTargetMl) * 100));

  // Study today
  const studyMinsToday = state.studySessions
    .filter((s) => s.date === today)
    .reduce((acc, s) => acc + s.minutes, 0);
  const pendingTasks = state.studyTasks.filter((t) => !t.completed);
  const completedTasksToday = state.studyTasks.filter(
    (t) => t.completed && t.completedAt?.startsWith(today)
  ).length;

  // Today's schedule & upcoming reminders
  const todaysEvents = state.calendarEvents
    .filter((e) => e.date === today)
    .sort((a, b) => (a.time || '23:59').localeCompare(b.time || '23:59'));

  const upcomingReminders = state.calendarEvents
    .filter((e) => e.date >= today && !e.completed)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  // Active goals
  const activeGoals = state.lifeGoals.filter((g) => !g.completed).slice(0, 3);

  // Productivity score (composite from real today data)
  const dailyScore = useMemo(() => {
    const components: number[] = [];
    if (todaysHabits.length > 0) components.push(habitPct);
    components.push(stepPct);
    components.push(waterPct);
    if (state.studyTasks.length > 0) {
      const done = state.studyTasks.filter((t) => t.completed).length;
      components.push(Math.round((done / state.studyTasks.length) * 100));
    }
    if (components.length === 0) return 0;
    return Math.round(components.reduce((a, b) => a + b, 0) / components.length);
  }, [todaysHabits.length, habitPct, stepPct, waterPct, state.studyTasks]);

  const isWidgetVisible = (id: DashboardWidgetId) =>
    state.dashboardConfig.visibleWidgets.includes(id);

  const toggleWidget = (id: DashboardWidgetId) => {
    updateState((prev) => {
      const exists = prev.dashboardConfig.visibleWidgets.includes(id);
      const next = exists
        ? prev.dashboardConfig.visibleWidgets.filter((w) => w !== id)
        : [...prev.dashboardConfig.visibleWidgets, id];
      return { ...prev, dashboardConfig: { ...prev.dashboardConfig, visibleWidgets: next } };
    });
  };

  const quickAddWater = (ml: number) => {
    updateState((prev) => {
      const existing = prev.waterEntries.find((w) => w.date === today);
      const nextAmount = Math.max(0, (existing?.amountMl ?? 0) + ml);
      const others = prev.waterEntries.filter((w) => w.date !== today);
      return {
        ...prev,
        waterEntries: [
          ...others,
          { date: today, amountMl: nextAmount, updatedAt: new Date().toISOString() },
        ],
      };
    });
    pushToast(`+${ml} ml water logged`, 'Staying hydrated!', 'success');
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Hero Greeting Banner */}
      <section className="glass-card rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15">
                {formattedDate}
              </span>
              <span
                className="px-3 py-1 rounded-full border border-white/15"
                style={{ color: 'var(--accent-primary)', background: 'rgba(255,255,255,0.06)' }}
              >
                {THEME_META[activeTheme].label}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
              {getGreetingForTheme(activeTheme, state.profile.displayName)}
            </h1>

            <div className="flex items-start gap-2.5 pt-1">
              <Quote className="w-4 h-4 shrink-0 mt-1 opacity-70" style={{ color: 'var(--accent-primary)' }} />
              <p className="text-sm italic leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                “{MOTIVATIONAL_QUOTES[quoteIdx]}”
              </p>
              <button
                onClick={() => setQuoteIdx((i) => (i + 1) % MOTIVATIONAL_QUOTES.length)}
                className="p-1.5 rounded-lg hover:bg-white/10 transition shrink-0 cursor-pointer"
                title="Next motivational quote"
                aria-label="Refresh quote"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => quickAddWater(250)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-sky-500/20 border border-sky-400/30 text-sky-200 hover:bg-sky-500/30 transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> 250ml Water
            </button>
            <button
              onClick={() => setActiveSection('health')}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 hover:bg-emerald-500/30 transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Footprints className="w-3.5 h-3.5" /> Log Steps
            </button>
            <button
              onClick={() => setActiveSection('finance')}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-500/20 border border-amber-400/30 text-amber-200 hover:bg-amber-500/30 transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Expense
            </button>
            <button
              onClick={() => setActiveSection('dreambook')}
              className="accent-btn px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <BookHeart className="w-3.5 h-3.5" /> Open Dream Book
            </button>
            <button
              onClick={() => setCustomizeOpen((o) => !o)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Customize
            </button>
          </div>
        </div>

        {/* Customize Widgets Drawer */}
        {customizeOpen && (
          <div className="mt-5 pt-5 border-t border-white/10">
            <div className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
              Toggle Dashboard Widgets
            </div>
            <div className="flex flex-wrap gap-2">
              {ALL_WIDGETS.map((w) => {
                const active = isWidgetVisible(w.id);
                return (
                  <button
                    key={w.id}
                    onClick={() => toggleWidget(w.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-indigo-500/30 border-indigo-400/50 text-white'
                        : 'bg-white/5 border-white/10 text-[var(--text-muted)]'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {w.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Top Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isWidgetVisible('habits') && (
          <div
            onClick={() => setActiveSection('habits')}
            className="glass-card glass-card-interactive rounded-2xl p-5 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Today&apos;s Habits
              </span>
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="text-2xl font-extrabold">
              {completedHabitsToday} <span className="text-sm font-medium text-[var(--text-muted)]">/ {todaysHabits.length}</span>
            </div>
            <div className="mt-3 h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500"
                style={{ width: `${habitPct}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs" style={{ color: 'var(--text-secondary)' }}>
              <span>{habitPct}% complete</span>
              <span className="inline-flex items-center gap-0.5 text-emerald-300">
                Open <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        )}

        {isWidgetVisible('steps') && (
          <div
            onClick={() => setActiveSection('health')}
            className="glass-card glass-card-interactive rounded-2xl p-5 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Daily Steps
              </span>
              <Footprints className="w-5 h-5 text-amber-400" />
            </div>
            <div className="text-2xl font-extrabold">
              {stepsToday.toLocaleString()} <span className="text-xs font-medium text-[var(--text-muted)]">/ {stepTarget.toLocaleString()}</span>
            </div>
            <div className="mt-3 h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500"
                style={{ width: `${stepPct}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs" style={{ color: 'var(--text-secondary)' }}>
              <span>{stepPct}% of daily goal</span>
              <span className="inline-flex items-center gap-0.5 text-amber-300">
                Log <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        )}

        {isWidgetVisible('water') && (
          <div
            onClick={() => setActiveSection('health')}
            className="glass-card glass-card-interactive rounded-2xl p-5 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Water Intake
              </span>
              <Droplets className="w-5 h-5 text-sky-400" />
            </div>
            <div className="text-2xl font-extrabold">
              {(waterTodayMl / 1000).toFixed(2)} L <span className="text-xs font-medium text-[var(--text-muted)]">/ {(waterTargetMl / 1000).toFixed(1)} L</span>
            </div>
            <div className="mt-3 h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 transition-all duration-500"
                style={{ width: `${waterPct}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs" style={{ color: 'var(--text-secondary)' }}>
              <span>{waterPct}% hydrated</span>
              <span className="inline-flex items-center gap-0.5 text-sky-300">
                Track <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </div>
        )}

        {isWidgetVisible('study') && (
          <div
            onClick={() => setActiveSection('study')}
            className="glass-card glass-card-interactive rounded-2xl p-5 cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Study Progress
              </span>
              <GraduationCap className="w-5 h-5 text-violet-400" />
            </div>
            <div className="text-2xl font-extrabold">
              {(studyMinsToday / 60).toFixed(1)} hrs <span className="text-xs font-medium text-[var(--text-muted)]">today</span>
            </div>
            <div className="mt-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {pendingTasks.length} pending task{pendingTasks.length === 1 ? '' : 's'} • {completedTasksToday} done today
            </div>
            <div className="mt-2 flex items-center justify-end text-xs text-violet-300">
              Study Planner <ArrowUpRight className="w-3 h-3 ml-0.5" />
            </div>
          </div>
        )}
      </div>

      {/* Main Content Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-5">
          {isWidgetVisible('schedule') && (
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                  <h3 className="font-bold text-base">Today&apos;s Schedule</h3>
                </div>
                <button
                  onClick={() => setActiveSection('calendar')}
                  className="text-xs font-semibold hover:underline cursor-pointer"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  Open Calendar
                </button>
              </div>
              {todaysEvents.length === 0 ? (
                <div className="p-4 rounded-xl bg-white/5 text-sm flex items-center justify-between" style={{ color: 'var(--text-muted)' }}>
                  <span>No events scheduled for today yet.</span>
                  <button
                    onClick={() => setActiveSection('calendar')}
                    className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer"
                  >
                    + Add Event
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {todaysEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-sm truncate">{ev.title}</div>
                        <div className="text-xs capitalize" style={{ color: 'var(--text-muted)' }}>
                          {ev.type} {ev.time ? `• ${ev.time}` : ''}
                        </div>
                      </div>
                      <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/10 capitalize">
                        {ev.completed ? 'Done' : 'Scheduled'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {isWidgetVisible('tasks') && (
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-orange-400" />
                  <h3 className="font-bold text-base">Today&apos;s Priority Tasks</h3>
                </div>
                <button
                  onClick={() => setActiveSection('study')}
                  className="text-xs font-semibold hover:underline cursor-pointer"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  Manage Tasks
                </button>
              </div>
              {pendingTasks.length === 0 ? (
                <div className="p-4 rounded-xl bg-white/5 text-sm flex items-center justify-between" style={{ color: 'var(--text-muted)' }}>
                  <span>No pending study tasks. Add tasks in Study &amp; Career.</span>
                  <button
                    onClick={() => setActiveSection('study')}
                    className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer"
                  >
                    + Add Task
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {pendingTasks.slice(0, 5).map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          onClick={() =>
                            updateState((prev) => ({
                              ...prev,
                              studyTasks: prev.studyTasks.map((t) =>
                                t.id === task.id
                                  ? { ...t, completed: true, completedAt: new Date().toISOString() }
                                  : t
                              ),
                            }))
                          }
                          className="w-5 h-5 rounded-md border border-white/30 hover:border-emerald-400 shrink-0 cursor-pointer"
                          title="Mark task done"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">{task.title}</div>
                          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                            {task.category} • Due {task.deadline || 'No deadline'}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {isWidgetVisible('goals') && (
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-pink-400" />
                  <h3 className="font-bold text-base">Current Life Goals</h3>
                </div>
                <button
                  onClick={() => setActiveSection('goals')}
                  className="text-xs font-semibold hover:underline cursor-pointer"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  All Goals
                </button>
              </div>
              {activeGoals.length === 0 ? (
                <div className="p-4 rounded-xl bg-white/5 text-sm flex items-center justify-between" style={{ color: 'var(--text-muted)' }}>
                  <span>Set your first life goal to see your roadmap here.</span>
                  <button
                    onClick={() => setActiveSection('goals')}
                    className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer"
                  >
                    + Create Goal
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {activeGoals.map((goal) => (
                    <div
                      key={goal.id}
                      onClick={() => setActiveSection('goals')}
                      className="p-3.5 rounded-xl bg-white/5 border border-white/10 hover:border-white/25 transition cursor-pointer"
                    >
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-purple-300">
                        {goal.category}
                      </div>
                      <div className="font-bold text-sm mt-1 truncate">{goal.title}</div>
                      <div className="mt-2.5 h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${goal.progress}%`, background: 'var(--accent-gradient)' }}
                        />
                      </div>
                      <div className="mt-1.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {goal.progress}% • {goal.type}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-5">
          {isWidgetVisible('pomodoro') && (
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Timer className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                  <h3 className="font-bold text-base">Pomodoro Shortcut</h3>
                </div>
                <button
                  onClick={() => setActiveSection('pomodoro')}
                  className="text-xs font-semibold hover:underline cursor-pointer"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  Full Timer
                </button>
              </div>
              <div className="text-center py-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="text-[11px] uppercase tracking-widest font-bold" style={{ color: 'var(--text-muted)' }}>
                  {pomodoro.mode === 'focus'
                    ? 'Focus Session'
                    : pomodoro.mode === 'shortBreak'
                    ? 'Short Break'
                    : 'Long Break'}
                </div>
                <div className="text-4xl font-extrabold tracking-tight my-2 font-mono">
                  {formatTimer(pomodoro.secondsLeft)}
                </div>
                <div className="flex items-center justify-center gap-2 mt-3">
                  {pomodoro.isRunning ? (
                    <button
                      onClick={pomodoro.pause}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500/20 border border-amber-400/40 text-amber-200 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Pause className="w-3.5 h-3.5" /> Pause
                    </button>
                  ) : (
                    <button
                      onClick={pomodoro.start}
                      className="accent-btn px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" /> Start Focus
                    </button>
                  )}
                </div>
                <div className="text-[11px] mt-3" style={{ color: 'var(--text-muted)' }}>
                  {pomodoro.sessionCountToday} focus session{pomodoro.sessionCountToday === 1 ? '' : 's'} completed today
                </div>
              </div>
            </div>
          )}

          {isWidgetVisible('productivity') && (
            <div
              onClick={() => setActiveSection('analytics')}
              className="glass-card glass-card-interactive rounded-2xl p-5 cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-bold text-base">Daily Productivity</h3>
                </div>
                <Sparkles className="w-4 h-4 text-amber-300" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold">{dailyScore}%</span>
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  composite today
                </span>
              </div>
              <p className="text-xs mt-2 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Calculated from your completed habits, steps, hydration, and study tasks today.
              </p>
            </div>
          )}

          {isWidgetVisible('reminders') && (
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-indigo-300" />
                  <h3 className="font-bold text-base">Upcoming Reminders</h3>
                </div>
                <button
                  onClick={() => setActiveSection('calendar')}
                  className="text-xs font-semibold hover:underline cursor-pointer"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  View All
                </button>
              </div>
              {upcomingReminders.length === 0 ? (
                <p className="text-xs p-3 rounded-xl bg-white/5" style={{ color: 'var(--text-muted)' }}>
                  No upcoming events or deadlines.
                </p>
              ) : (
                <div className="space-y-2">
                  {upcomingReminders.map((rem) => (
                    <div key={rem.id} className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs">
                      <div className="font-semibold truncate">{rem.title}</div>
                      <div style={{ color: 'var(--text-muted)' }}>
                        {rem.date} {rem.time ? `at ${rem.time}` : ''} • {rem.type}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
