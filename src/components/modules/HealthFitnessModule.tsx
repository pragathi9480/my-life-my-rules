import React, { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Droplets,
  Dumbbell,
  Footprints,
  Info,
  Scale,
  Trash2,
} from 'lucide-react';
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
import { formatShortDate, getLastNDays, toLocalDateString, uid } from '../../utils/date';

export const HealthFitnessModule: React.FC = () => {
  const { state, updateState, pushToast } = useApp();
  const today = toLocalDateString();

  // Steps state
  const [stepDate, setStepDate] = useState(today);
  const [stepInput, setStepInput] = useState('');
  const [stepChartMode, setStepChartMode] = useState<'7' | '30'>('7');
  const [editingStepTarget, setEditingStepTarget] = useState(false);
  const [newStepTarget, setNewStepTarget] = useState(String(state.healthSettings.stepTarget));

  // Water state
  const [customWater, setCustomWater] = useState('');
  const [newWaterTarget, setNewWaterTarget] = useState(String(state.healthSettings.waterTargetMl));
  const [editingWaterTarget, setEditingWaterTarget] = useState(false);

  // Workout state
  const [workoutType, setWorkoutType] = useState('Brisk Walk / Run');
  const [workoutMins, setWorkoutMins] = useState(30);
  const [workoutIntensity, setWorkoutIntensity] = useState<'Light' | 'Moderate' | 'Intense'>('Moderate');
  const [workoutNotes, setWorkoutNotes] = useState('');
  const [workoutDate, setWorkoutDate] = useState(today);

  // Weight state
  const [weightVal, setWeightVal] = useState('');
  const [weightDate, setWeightDate] = useState(today);
  const [targetWeightInput, setTargetWeightInput] = useState(
    state.healthSettings.targetWeight ? String(state.healthSettings.targetWeight) : ''
  );

  // Step analytics (strictly manual / logged data)
  const stepTarget = state.healthSettings.stepTarget || 8000;
  const todaySteps = state.stepEntries.find((s) => s.date === today)?.steps ?? 0;
  const remainingSteps = Math.max(0, stepTarget - todaySteps);
  const stepPct = Math.min(100, Math.round((todaySteps / stepTarget) * 100));

  const stepStats = useMemo(() => {
    if (state.stepEntries.length === 0) return { avg: 0, best: null as null | { date: string; steps: number } };
    const total = state.stepEntries.reduce((acc, s) => acc + s.steps, 0);
    const best = state.stepEntries.reduce((max, s) => (s.steps > max.steps ? s : max), state.stepEntries[0]);
    return { avg: Math.round(total / state.stepEntries.length), best };
  }, [state.stepEntries]);

  const stepChartData = useMemo(() => {
    const days = getLastNDays(stepChartMode === '7' ? 7 : 30, today);
    return days.map((d) => ({
      date: formatShortDate(d),
      steps: state.stepEntries.find((s) => s.date === d)?.steps ?? 0,
    }));
  }, [state.stepEntries, stepChartMode, today]);

  const saveStepEntry = (mode: 'add' | 'set') => {
    const num = parseInt(stepInput, 10);
    if (isNaN(num) || num < 0) {
      pushToast('Invalid step count', 'Enter a non-negative number of steps.', 'warning');
      return;
    }
    updateState((prev) => {
      const existing = prev.stepEntries.find((s) => s.date === stepDate);
      const nextSteps = mode === 'add' ? (existing?.steps ?? 0) + num : num;
      const others = prev.stepEntries.filter((s) => s.date !== stepDate);
      return {
        ...prev,
        stepEntries: [
          ...others,
          {
            date: stepDate,
            steps: nextSteps,
            source: 'manual' as const,
            updatedAt: new Date().toISOString(),
          },
        ].sort((a, b) => b.date.localeCompare(a.date)),
      };
    });
    setStepInput('');
    pushToast(
      mode === 'add' ? `Added ${num.toLocaleString()} steps` : `Updated steps to ${num.toLocaleString()}`,
      `Date: ${stepDate}`,
      'success'
    );
  };

  // Water
  const waterTargetMl = state.healthSettings.waterTargetMl || 2500;
  const waterTodayMl = state.waterEntries.find((w) => w.date === today)?.amountMl ?? 0;
  const waterPct = Math.min(100, Math.round((waterTodayMl / waterTargetMl) * 100));

  const adjustWater = (deltaMl: number) => {
    updateState((prev) => {
      const existing = prev.waterEntries.find((w) => w.date === today);
      const next = Math.max(0, (existing?.amountMl ?? 0) + deltaMl);
      const others = prev.waterEntries.filter((w) => w.date !== today);
      return {
        ...prev,
        waterEntries: [
          ...others,
          { date: today, amountMl: next, updatedAt: new Date().toISOString() },
        ].sort((a, b) => b.date.localeCompare(a.date)),
      };
    });
  };

  // Circular SVG values
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (stepPct / 100) * circumference;

  // Weekly workout summary
  const last7Set = useMemo(() => new Set(getLastNDays(7, today)), [today]);
  const weeklyWorkouts = state.workoutEntries.filter((w) => last7Set.has(w.date));
  const weeklyWorkoutMins = weeklyWorkouts.reduce((acc, w) => acc + w.durationMinutes, 0);

  // Weight chart
  const weightChartData = useMemo(() => {
    return [...state.weightEntries]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((w) => ({
        date: formatShortDate(w.date),
        weight: w.weight,
      }));
  }, [state.weightEntries]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Health &amp; Fitness Tracker</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Track your daily steps, hydration, workouts, and weight milestones.
        </p>
      </div>

      {/* Non-medical disclaimer */}
      <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-400/25 flex items-start gap-2.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
        <Info className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
        <span>
          <strong className="text-white">Wellness Notice:</strong> This tracker is for personal habit and fitness logging only. It does not generate automatic sensor readings, provide medical diagnoses, or replace professional medical advice.
        </span>
      </div>

      {/* A. DAILY STEP TRACKER */}
      <section className="glass-card rounded-3xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Footprints className="w-6 h-6 text-amber-400" />
            <div>
              <h2 className="text-lg font-bold">Daily Step Tracker (Manual Entry)</h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Architecture ready for future phone/platform health sync • Currently manual logging
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {editingStepTarget ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={500}
                  max={100000}
                  value={newStepTarget}
                  onChange={(e) => setNewStepTarget(e.target.value)}
                  className="input-field text-xs w-24 py-1.5"
                />
                <button
                  onClick={() => {
                    const val = Math.max(500, parseInt(newStepTarget, 10) || 8000);
                    updateState((prev) => ({
                      ...prev,
                      healthSettings: { ...prev.healthSettings, stepTarget: val },
                    }));
                    setEditingStepTarget(false);
                    pushToast('Step target updated', `${val.toLocaleString()} steps/day`, 'success');
                  }}
                  className="accent-btn px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Save
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setNewStepTarget(String(stepTarget));
                  setEditingStepTarget(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
              >
                Target: {stepTarget.toLocaleString()} steps (Edit)
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          {/* Circular Progress Indicator */}
          <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-white/5 border border-white/10">
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-40 h-40 -rotate-90" viewBox="0 0 150 150">
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="12"
                  fill="none"
                />
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  stroke="url(#stepGrad)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-700"
                />
                <defs>
                  <linearGradient id="stepGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#f97316" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-extrabold">{todaySteps.toLocaleString()}</span>
                <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {stepPct}% achieved
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 w-full mt-4 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-white/5">
                <div style={{ color: 'var(--text-muted)' }}>Remaining</div>
                <div className="font-bold text-sm mt-0.5">{remainingSteps.toLocaleString()}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/5">
                <div style={{ color: 'var(--text-muted)' }}>Average</div>
                <div className="font-bold text-sm mt-0.5">{stepStats.avg.toLocaleString()}</div>
              </div>
            </div>

            {stepStats.best && (
              <div className="mt-3 w-full p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-xs flex items-center justify-center gap-1.5 text-amber-200">
                <Award className="w-4 h-4 shrink-0" />
                <span>
                  Best Day: <strong>{stepStats.best.steps.toLocaleString()}</strong> ({formatShortDate(stepStats.best.date)})
                </span>
              </div>
            )}
          </div>

          {/* Manual Entry + Chart */}
          <div className="lg:col-span-2 space-y-5">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Log or Correct Steps
              </div>
              <div className="flex flex-wrap gap-2.5">
                <input
                  type="date"
                  value={stepDate}
                  onChange={(e) => setStepDate(e.target.value)}
                  className="input-field text-xs"
                />
                <input
                  type="number"
                  min={0}
                  max={200000}
                  value={stepInput}
                  onChange={(e) => setStepInput(e.target.value)}
                  placeholder="Enter step count..."
                  className="input-field text-xs flex-1 min-w-[150px]"
                />
                <button
                  onClick={() => saveStepEntry('add')}
                  className="accent-btn px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  + Add Steps
                </button>
                <button
                  onClick={() => saveStepEntry('set')}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 cursor-pointer"
                >
                  Set / Correct Total
                </button>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Step History Chart
                </span>
                <div className="flex gap-1 bg-white/5 p-1 rounded-xl">
                  {(['7', '30'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setStepChartMode(m)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                        stepChartMode === m ? 'accent-btn' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {m}D
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stepChartData}>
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
                    <Bar dataKey="steps" name="Steps" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Step History Table */}
        {state.stepEntries.length > 0 && (
          <div className="pt-2 border-t border-white/10">
            <div className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
              Recent Step Logs
            </div>
            <div className="flex flex-wrap gap-2">
              {state.stepEntries.slice(0, 10).map((entry) => (
                <div
                  key={entry.date}
                  className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs flex items-center gap-2"
                >
                  <span style={{ color: 'var(--text-muted)' }}>{formatShortDate(entry.date)}:</span>
                  <span className="font-bold">{entry.steps.toLocaleString()}</span>
                  <button
                    onClick={() => {
                      setStepDate(entry.date);
                      setStepInput(String(entry.steps));
                    }}
                    className="text-[11px] text-indigo-300 hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* B. WATER TRACKER & C. WORKOUT TRACKER */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Water Tracker */}
        <section className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Droplets className="w-5 h-5 text-sky-400" />
              <h2 className="text-lg font-bold">Water Tracker</h2>
            </div>
            {editingWaterTarget ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={500}
                  max={8000}
                  value={newWaterTarget}
                  onChange={(e) => setNewWaterTarget(e.target.value)}
                  className="input-field text-xs w-20 py-1"
                />
                <button
                  onClick={() => {
                    const val = Math.max(500, parseInt(newWaterTarget, 10) || 2500);
                    updateState((prev) => ({
                      ...prev,
                      healthSettings: { ...prev.healthSettings, waterTargetMl: val },
                    }));
                    setEditingWaterTarget(false);
                  }}
                  className="accent-btn px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Save
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setNewWaterTarget(String(waterTargetMl));
                  setEditingWaterTarget(true);
                }}
                className="text-xs px-2.5 py-1 rounded-lg bg-white/10 cursor-pointer"
              >
                Goal: {(waterTargetMl / 1000).toFixed(1)} L
              </button>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-400/25">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-sky-300">
                {(waterTodayMl / 1000).toFixed(2)} L
              </span>
              <span className="text-xs font-semibold">{waterPct}% of daily goal</span>
            </div>
            <div className="mt-3 h-3 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300 transition-all duration-500"
                style={{ width: `${waterPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[250, 500, 750].map((ml) => (
              <button
                key={ml}
                onClick={() => adjustWater(ml)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-500/20 border border-sky-400/30 text-sky-200 hover:bg-sky-500/30 cursor-pointer"
              >
                +{ml} ml
              </button>
            ))}
            <button
              onClick={() => adjustWater(-250)}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 cursor-pointer"
            >
              -250 ml
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="number"
              min={50}
              max={5000}
              value={customWater}
              onChange={(e) => setCustomWater(e.target.value)}
              placeholder="Custom ml (e.g. 350)"
              className="input-field text-xs flex-1"
            />
            <button
              onClick={() => {
                const ml = parseInt(customWater, 10);
                if (ml > 0) {
                  adjustWater(ml);
                  setCustomWater('');
                }
              }}
              className="accent-btn px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
            >
              Add Custom
            </button>
          </div>

          {state.waterEntries.length > 0 && (
            <div className="space-y-1.5 max-h-36 overflow-y-auto pt-2 border-t border-white/10">
              {state.waterEntries.slice(0, 7).map((w) => (
                <div key={w.date} className="flex justify-between text-xs px-2 py-1 rounded-lg bg-white/5">
                  <span style={{ color: 'var(--text-muted)' }}>{formatShortDate(w.date)}</span>
                  <span className="font-semibold">{(w.amountMl / 1000).toFixed(2)} L ({w.amountMl} ml)</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Workout Tracker */}
        <section className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Dumbbell className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-bold">Workout Tracker</h2>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 font-semibold">
              {weeklyWorkouts.length} this week • {weeklyWorkoutMins} mins
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!workoutType.trim() || workoutMins <= 0) return;
              updateState((prev) => ({
                ...prev,
                workoutEntries: [
                  {
                    id: uid('wrk'),
                    date: workoutDate,
                    type: workoutType.trim(),
                    durationMinutes: Number(workoutMins),
                    intensity: workoutIntensity,
                    notes: workoutNotes.trim() || undefined,
                  },
                  ...prev.workoutEntries,
                ],
              }));
              setWorkoutNotes('');
              pushToast('Workout logged', `${workoutType.trim()} (${workoutMins}m)`, 'success');
            }}
            className="space-y-2.5"
          >
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={workoutType}
                onChange={(e) => setWorkoutType(e.target.value)}
                placeholder="Workout type"
                className="input-field text-xs"
              />
              <input
                type="date"
                value={workoutDate}
                onChange={(e) => setWorkoutDate(e.target.value)}
                className="input-field text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={5}
                max={480}
                value={workoutMins}
                onChange={(e) => setWorkoutMins(Number(e.target.value))}
                placeholder="Duration (mins)"
                className="input-field text-xs"
              />
              <select
                value={workoutIntensity}
                onChange={(e) => setWorkoutIntensity(e.target.value as typeof workoutIntensity)}
                className="input-field text-xs"
              >
                <option value="Light" className="bg-slate-900">Light</option>
                <option value="Moderate" className="bg-slate-900">Moderate</option>
                <option value="Intense" className="bg-slate-900">Intense</option>
              </select>
            </div>
            <input
              type="text"
              value={workoutNotes}
              onChange={(e) => setWorkoutNotes(e.target.value)}
              placeholder="Optional workout notes..."
              className="input-field text-xs w-full"
            />
            <button type="submit" className="accent-btn w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer">
              + Log Workout
            </button>
          </form>

          <div className="space-y-2 max-h-44 overflow-y-auto">
            {state.workoutEntries.length === 0 ? (
              <p className="text-xs p-3 rounded-xl bg-white/5" style={{ color: 'var(--text-muted)' }}>
                No workouts logged yet.
              </p>
            ) : (
              state.workoutEntries.slice(0, 8).map((w) => (
                <div key={w.id} className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-emerald-400" />
                      {w.type} • {w.durationMinutes} min ({w.intensity})
                    </div>
                    <div style={{ color: 'var(--text-muted)' }}>
                      {formatShortDate(w.date)} {w.notes ? `• ${w.notes}` : ''}
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        workoutEntries: prev.workoutEntries.filter((x) => x.id !== w.id),
                      }))
                    }
                    className="p-1 text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* D. WEIGHT TRACKER */}
      <section className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-violet-400" />
            <h2 className="text-lg font-bold">Weight Tracker ({state.profile.weightUnit})</h2>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.1"
              value={targetWeightInput}
              onChange={(e) => setTargetWeightInput(e.target.value)}
              placeholder={`Target (${state.profile.weightUnit})`}
              className="input-field text-xs w-28"
            />
            <button
              onClick={() => {
                const tw = parseFloat(targetWeightInput);
                if (!isNaN(tw) && tw > 0) {
                  updateState((prev) => ({
                    ...prev,
                    healthSettings: { ...prev.healthSettings, targetWeight: tw },
                  }));
                  pushToast('Target weight saved', `${tw} ${state.profile.weightUnit}`, 'success');
                }
              }}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
            >
              Set Target
            </button>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const val = parseFloat(weightVal);
            if (isNaN(val) || val <= 0) return;
            updateState((prev) => ({
              ...prev,
              weightEntries: [
                { id: uid('wt'), date: weightDate, weight: val },
                ...prev.weightEntries.filter((x) => x.date !== weightDate),
              ].sort((a, b) => b.date.localeCompare(a.date)),
            }));
            setWeightVal('');
            pushToast('Weight record saved', `${val} ${state.profile.weightUnit}`, 'success');
          }}
          className="flex flex-wrap gap-2.5"
        >
          <input
            type="date"
            value={weightDate}
            onChange={(e) => setWeightDate(e.target.value)}
            className="input-field text-xs"
          />
          <input
            type="number"
            step="0.1"
            required
            value={weightVal}
            onChange={(e) => setWeightVal(e.target.value)}
            placeholder={`Weight (${state.profile.weightUnit})`}
            className="input-field text-xs w-40"
          />
          <button type="submit" className="accent-btn px-4 py-2 rounded-xl text-xs font-bold cursor-pointer">
            + Log Weight
          </button>
          {state.healthSettings.targetWeight && (
            <span className="self-center text-xs px-3 py-1.5 rounded-xl bg-white/5" style={{ color: 'var(--text-secondary)' }}>
              Target: <strong>{state.healthSettings.targetWeight} {state.profile.weightUnit}</strong>
            </span>
          )}
        </form>

        {weightChartData.length === 0 ? (
          <p className="text-xs p-4 rounded-xl bg-white/5" style={{ color: 'var(--text-muted)' }}>
            Log your weight entries to visualize progress over time.
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
            <div className="lg:col-span-2 h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weightChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} domain={['auto', 'auto']} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Line type="monotone" dataKey="weight" stroke="#a855f7" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-1.5 max-h-52 overflow-y-auto">
              {state.weightEntries.map((w) => (
                <div key={w.id} className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 text-xs">
                  <span>{formatShortDate(w.date)}</span>
                  <span className="font-bold">{w.weight} {state.profile.weightUnit}</span>
                  <button
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        weightEntries: prev.weightEntries.filter((x) => x.id !== w.id),
                      }))
                    }
                    className="text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
