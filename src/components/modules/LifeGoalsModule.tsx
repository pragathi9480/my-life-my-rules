import React, { useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  Check,
  Edit2,
  ImagePlus,
  Plus,
  Target,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { deleteImageFromIDB, processAndStoreImage } from '../../services/idb';
import { GoalCategory, GoalMilestone, GoalType, LifeGoal } from '../../types';
import { formatShortDate, toLocalDateString, uid } from '../../utils/date';
import { ConfirmModal } from '../ConfirmModal';
import { IDBImage } from '../IDBImage';

const GOAL_CATEGORIES: GoalCategory[] = [
  'Education',
  'Career',
  'Fitness',
  'Finance',
  'Travel',
  'Personal Growth',
  'Lifestyle',
  'Other',
];

const GOAL_TYPES: GoalType[] = ['Daily', 'Monthly', '6-Month', 'Yearly', 'Long-Term'];

export const LifeGoalsModule: React.FC = () => {
  const { state, updateState, pushToast } = useApp();
  const today = toLocalDateString();

  const [filterCat, setFilterCat] = useState<string>('All');
  const [filterType, setFilterType] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<LifeGoal | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LifeGoal | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GoalCategory>('Personal Growth');
  const [type, setType] = useState<GoalType>('Monthly');
  const [startDate, setStartDate] = useState(today);
  const [targetDate, setTargetDate] = useState(today);
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [progress, setProgress] = useState(0);
  const [milestones, setMilestones] = useState<GoalMilestone[]>([]);
  const [newMilestone, setNewMilestone] = useState('');
  const [imageId, setImageId] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setCategory('Personal Growth');
    setType('Monthly');
    setStartDate(today);
    setTargetDate(today);
    setPriority('Medium');
    setProgress(0);
    setMilestones([]);
    setNewMilestone('');
    setImageId(undefined);
    setModalOpen(true);
  };

  const openEdit = (g: LifeGoal) => {
    setEditing(g);
    setTitle(g.title);
    setDescription(g.description);
    setCategory(g.category);
    setType(g.type);
    setStartDate(g.startDate);
    setTargetDate(g.targetDate);
    setPriority(g.priority);
    setProgress(g.progress);
    setMilestones(g.milestones);
    setNewMilestone('');
    setImageId(g.imageId);
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const rec = await processAndStoreImage(file);
      setImageId(rec.id);
      pushToast('Goal image uploaded', rec.name, 'success');
    } catch (err) {
      pushToast(
        'Upload failed',
        err instanceof Error ? err.message : 'Could not store image.',
        'warning'
      );
    } finally {
      setUploading(false);
    }
  };

  const addMilestone = () => {
    if (!newMilestone.trim()) return;
    const next = [...milestones, { id: uid('ms'), title: newMilestone.trim(), completed: false }];
    setMilestones(next);
    setNewMilestone('');
  };

  const saveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const computedProgress =
      milestones.length > 0
        ? Math.round((milestones.filter((m) => m.completed).length / milestones.length) * 100)
        : progress;

    if (editing) {
      updateState((prev) => ({
        ...prev,
        lifeGoals: prev.lifeGoals.map((g) =>
          g.id === editing.id
            ? {
                ...g,
                title: title.trim(),
                description: description.trim(),
                category,
                type,
                startDate,
                targetDate,
                priority,
                progress: g.completed ? 100 : computedProgress,
                milestones,
                imageId,
              }
            : g
        ),
      }));
      pushToast('Goal updated', title.trim(), 'success');
    } else {
      const newGoal: LifeGoal = {
        id: uid('goal'),
        title: title.trim(),
        description: description.trim(),
        category,
        type,
        startDate,
        targetDate,
        priority,
        progress: computedProgress,
        milestones,
        imageId,
        completed: false,
        createdAt: today,
      };
      updateState((prev) => ({ ...prev, lifeGoals: [newGoal, ...prev.lifeGoals] }));
      pushToast('Goal created', title.trim(), 'success');
    }
    setModalOpen(false);
  };

  const toggleGoalMilestone = (goalId: string, msId: string) => {
    updateState((prev) => ({
      ...prev,
      lifeGoals: prev.lifeGoals.map((g) => {
        if (g.id !== goalId) return g;
        const nextMs = g.milestones.map((m) =>
          m.id === msId ? { ...m, completed: !m.completed } : m
        );
        const pct =
          nextMs.length > 0
            ? Math.round((nextMs.filter((m) => m.completed).length / nextMs.length) * 100)
            : g.progress;
        return { ...g, milestones: nextMs, progress: pct };
      }),
    }));
  };

  const markGoalCompleted = (goal: LifeGoal) => {
    const nextDone = !goal.completed;
    updateState((prev) => ({
      ...prev,
      lifeGoals: prev.lifeGoals.map((g) =>
        g.id === goal.id
          ? {
              ...g,
              completed: nextDone,
              progress: nextDone ? 100 : g.progress,
              completedAt: nextDone ? today : undefined,
            }
          : g
      ),
    }));
    if (nextDone) {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
      pushToast('Goal Achieved!', `Congratulations on completing "${goal.title}"!`, 'achievement');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.imageId) {
      await deleteImageFromIDB(deleteTarget.imageId).catch(() => {});
    }
    updateState((prev) => ({
      ...prev,
      lifeGoals: prev.lifeGoals.filter((g) => g.id !== deleteTarget.id),
    }));
    setDeleteTarget(null);
    pushToast('Goal deleted', undefined, 'info');
  };

  const filtered = useMemo(() => {
    return state.lifeGoals.filter((g) => {
      if (filterCat !== 'All' && g.category !== filterCat) return false;
      if (filterType !== 'All' && g.type !== filterType) return false;
      return true;
    });
  }, [state.lifeGoals, filterCat, filterType]);

  const activeGoals = filtered.filter((g) => !g.completed);
  const completedGoals = filtered.filter((g) => g.completed);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">My Life Goals</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Turn intentions into milestones across daily, monthly, yearly, and long-term horizons.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="accent-btn px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Life Goal
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl p-4 flex flex-wrap gap-3 items-center">
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="input-field text-xs"
        >
          <option value="All" className="bg-slate-900">All Categories</option>
          {GOAL_CATEGORIES.map((c) => (
            <option key={c} value={c} className="bg-slate-900">{c}</option>
          ))}
        </select>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="input-field text-xs"
        >
          <option value="All" className="bg-slate-900">All Time Horizons</option>
          {GOAL_TYPES.map((t) => (
            <option key={t} value={t} className="bg-slate-900">{t}</option>
          ))}
        </select>

        <div className="text-xs ml-auto" style={{ color: 'var(--text-muted)' }}>
          {activeGoals.length} active • {completedGoals.length} achieved
        </div>
      </div>

      {/* Active Goals */}
      {activeGoals.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center space-y-3">
          <Target className="w-10 h-10 mx-auto opacity-50" />
          <div className="font-bold text-base">No active goals match this filter</div>
          <p className="text-xs max-w-md mx-auto" style={{ color: 'var(--text-secondary)' }}>
            Create a goal with milestones, priority, target dates, and an inspiring cover image.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {activeGoals.map((goal) => (
            <div key={goal.id} className="glass-card rounded-3xl overflow-hidden flex flex-col">
              {goal.imageId && (
                <div className="h-40 w-full overflow-hidden bg-black/20">
                  <IDBImage imageId={goal.imageId} alt={goal.title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-5 flex-1 flex flex-col space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
                      {goal.category}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-white/10">
                      {goal.type}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        goal.priority === 'High'
                          ? 'bg-rose-500/20 text-rose-200'
                          : goal.priority === 'Medium'
                          ? 'bg-amber-500/20 text-amber-200'
                          : 'bg-emerald-500/20 text-emerald-200'
                      }`}
                    >
                      {goal.priority}
                    </span>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => openEdit(goal)} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(goal)}
                      className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-base leading-snug">{goal.title}</h3>
                  {goal.description && (
                    <p className="text-xs mt-1 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                      {goal.description}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span style={{ color: 'var(--text-muted)' }}>Progress</span>
                    <span className="font-bold">{goal.progress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${goal.progress}%`, background: 'var(--accent-gradient)' }}
                    />
                  </div>
                </div>

                {goal.milestones.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {goal.milestones.map((ms) => (
                      <button
                        key={ms.id}
                        onClick={() => toggleGoalMilestone(goal.id, ms.id)}
                        className="w-full flex items-center gap-2 text-left text-xs p-1.5 rounded-lg hover:bg-white/5 cursor-pointer"
                      >
                        <span
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                            ms.completed ? 'bg-emerald-500 border-emerald-400' : 'border-white/30'
                          }`}
                        >
                          {ms.completed && <Check className="w-3 h-3 text-white" />}
                        </span>
                        <span className={ms.completed ? 'line-through opacity-60' : ''}>{ms.title}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-auto pt-3 border-t border-white/10 flex items-center justify-between text-[11px]">
                  <span style={{ color: 'var(--text-muted)' }}>
                    Target: {formatShortDate(goal.targetDate)}
                  </span>
                  <button
                    onClick={() => markGoalCompleted(goal)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 font-bold hover:bg-emerald-500/30 cursor-pointer"
                  >
                    Mark Completed
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Completed Goals Celebration Section */}
      {completedGoals.length > 0 && (
        <section className="glass-card rounded-3xl p-6 space-y-4 border border-amber-400/30">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-amber-300" />
            <div>
              <h2 className="text-lg font-bold">Completed Goals Hall of Fame</h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Celebrating {completedGoals.length} goal{completedGoals.length === 1 ? '' : 's'} turned into reality!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {completedGoals.map((g) => (
              <div key={g.id} className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/25 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-200">
                    <Award className="w-4 h-4" /> Achieved
                  </span>
                  <button
                    onClick={() => markGoalCompleted(g)}
                    className="text-[11px] text-[var(--text-muted)] hover:underline cursor-pointer"
                  >
                    Reopen
                  </button>
                </div>
                <div className="font-bold text-sm">{g.title}</div>
                <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  {g.category} • Completed {g.completedAt ? formatShortDate(g.completedAt) : ''}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm overflow-y-auto">
          <div className="glass-strong rounded-3xl max-w-lg w-full p-6 border border-white/15 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">{editing ? 'Edit Life Goal' : 'Create Life Goal'}</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={saveGoal} className="space-y-3.5 max-h-[75vh] overflow-y-auto pr-1">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Goal title..."
                className="input-field w-full text-sm"
              />
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Why does this goal matter to you?"
                className="input-field w-full text-xs"
              />
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as GoalCategory)}
                  className="input-field text-xs"
                >
                  {GOAL_CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-slate-900">{c}</option>
                  ))}
                </select>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as GoalType)}
                  className="input-field text-xs"
                >
                  {GOAL_TYPES.map((t) => (
                    <option key={t} value={t} className="bg-slate-900">{t}</option>
                  ))}
                </select>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as typeof priority)}
                  className="input-field text-xs"
                >
                  <option value="High" className="bg-slate-900">High Priority</option>
                  <option value="Medium" className="bg-slate-900">Medium Priority</option>
                  <option value="Low" className="bg-slate-900">Low Priority</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] mb-1" style={{ color: 'var(--text-muted)' }}>Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="input-field w-full text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] mb-1" style={{ color: 'var(--text-muted)' }}>Target Date</label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="input-field w-full text-xs"
                  />
                </div>
              </div>

              {milestones.length === 0 && (
                <div>
                  <label className="block text-xs font-semibold mb-1">Progress: {progress}%</label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full accent-purple-500 cursor-pointer"
                  />
                </div>
              )}

              {/* Milestones */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold">Milestones</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMilestone}
                    onChange={(e) => setNewMilestone(e.target.value)}
                    placeholder="Add a step or milestone..."
                    className="input-field text-xs flex-1"
                  />
                  <button
                    type="button"
                    onClick={addMilestone}
                    className="px-3 py-2 rounded-xl bg-white/10 text-xs font-semibold cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
                {milestones.map((ms) => (
                  <div key={ms.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-white/5">
                    <span>{ms.title}</span>
                    <button
                      type="button"
                      onClick={() => setMilestones((m) => m.filter((x) => x.id !== ms.id))}
                      className="text-rose-300 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Optional Image Upload */}
              <div>
                <label className="block text-xs font-semibold mb-1">Optional Inspiration Image</label>
                <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-white/25 hover:border-white/50 cursor-pointer text-xs">
                  <ImagePlus className="w-4 h-4" />
                  <span>{uploading ? 'Optimizing & saving...' : imageId ? 'Change Image' : 'Upload Image'}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="accent-btn px-5 py-2 rounded-xl text-xs font-bold cursor-pointer">
                  Save Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Goal?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete Goal"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
