import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Edit2,
  Heart,
  Lock,
  Plus,
  Smile,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { DiaryEntry, MoodLevel } from '../../types';
import { formatShortDate, toLocalDateString, uid } from '../../utils/date';

const MOODS: { label: MoodLevel; score: number; emoji: string; color: string }[] = [
  { label: 'Radiant', score: 5, emoji: '✨', color: '#fbbf24' },
  { label: 'Calm', score: 4, emoji: '🌿', color: '#34d399' },
  { label: 'Focused', score: 4, emoji: '🎯', color: '#818cf8' },
  { label: 'Tired', score: 3, emoji: '🌙', color: '#94a3b8' },
  { label: 'Stressed', score: 2, emoji: '⚡', color: '#fb923c' },
  { label: 'Low', score: 1, emoji: '🌧️', color: '#f472b6' },
];

const REFLECTION_PROMPTS = [
  'What gave me energy today, and what drained it?',
  'What am I proud of myself for handling this week?',
  'What is one gentle boundary I want to honor tomorrow?',
  'What small win deserves appreciation right now?',
];

export const MindSelfCareModule: React.FC = () => {
  const { state, updateState, pushToast } = useApp();
  const today = toLocalDateString();
  const [tab, setTab] = useState<'mood' | 'diary' | 'affirmations'>('mood');

  // Mood
  const [selectedMood, setSelectedMood] = useState<MoodLevel>('Calm');
  const [moodNote, setMoodNote] = useState('');

  // Gratitude
  const [grat1, setGrat1] = useState('');
  const [grat2, setGrat2] = useState('');
  const [grat3, setGrat3] = useState('');

  // Diary
  const [diaryTitle, setDiaryTitle] = useState('');
  const [diaryContent, setDiaryContent] = useState('');
  const [editingDiary, setEditingDiary] = useState<DiaryEntry | null>(null);

  // Affirmations & Self Care
  const [newAffirmation, setNewAffirmation] = useState('');
  const [newSelfCare, setNewSelfCare] = useState('');

  // Reflection
  const [reflPrompt, setReflPrompt] = useState(REFLECTION_PROMPTS[0]);
  const [reflResponse, setReflResponse] = useState('');

  const saveMood = (e: React.FormEvent) => {
    e.preventDefault();
    const meta = MOODS.find((m) => m.label === selectedMood) ?? MOODS[1];
    updateState((prev) => ({
      ...prev,
      moodEntries: [
        {
          id: uid('mood'),
          date: today,
          mood: meta.label,
          score: meta.score,
          tags: [],
          note: moodNote.trim() || undefined,
          createdAt: new Date().toISOString(),
        },
        ...prev.moodEntries,
      ],
    }));
    setMoodNote('');
    pushToast('Mood logged', `${meta.emoji} ${meta.label}`, 'success');
  };

  const saveGratitude = (e: React.FormEvent) => {
    e.preventDefault();
    const items = [grat1, grat2, grat3].map((x) => x.trim()).filter(Boolean);
    if (items.length === 0) return;
    updateState((prev) => ({
      ...prev,
      gratitudeEntries: [
        { id: uid('grat'), date: today, items, createdAt: new Date().toISOString() },
        ...prev.gratitudeEntries,
      ],
    }));
    setGrat1('');
    setGrat2('');
    setGrat3('');
    pushToast('Gratitude saved', 'Added to your private journal.', 'success');
  };

  const saveDiary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!diaryTitle.trim() || !diaryContent.trim()) return;
    if (editingDiary) {
      updateState((prev) => ({
        ...prev,
        diaryEntries: prev.diaryEntries.map((d) =>
          d.id === editingDiary.id
            ? { ...d, title: diaryTitle.trim(), content: diaryContent.trim(), updatedAt: new Date().toISOString() }
            : d
        ),
      }));
      setEditingDiary(null);
      pushToast('Diary entry updated', undefined, 'success');
    } else {
      updateState((prev) => ({
        ...prev,
        diaryEntries: [
          {
            id: uid('diary'),
            date: today,
            title: diaryTitle.trim(),
            content: diaryContent.trim(),
            updatedAt: new Date().toISOString(),
          },
          ...prev.diaryEntries,
        ],
      }));
      pushToast('Diary entry saved privately', undefined, 'success');
    }
    setDiaryTitle('');
    setDiaryContent('');
  };

  const moodChartData = useMemo(() => {
    return [...state.moodEntries]
      .slice(0, 14)
      .reverse()
      .map((m) => ({
        date: formatShortDate(m.date),
        score: m.score,
        mood: m.mood,
      }));
  }, [state.moodEntries]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Mind &amp; Self-Care</h1>
          <p className="text-sm flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            Private personal space — all journal entries remain strictly in your local browser storage.
          </p>
        </div>

        <div className="flex gap-1.5 glass-card p-1 rounded-2xl self-start">
          {(
            [
              { id: 'mood', label: 'Mood & Gratitude', icon: Smile },
              { id: 'diary', label: 'Personal Diary', icon: BookOpen },
              { id: 'affirmations', label: 'Affirmations & Care', icon: Sparkles },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  tab === t.id ? 'accent-btn' : 'text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'mood' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Daily Mood Check-in */}
            <div className="glass-card rounded-3xl p-6 space-y-4">
              <h3 className="font-bold text-base">How are you feeling right now?</h3>
              <form onSubmit={saveMood} className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  {MOODS.map((m) => (
                    <button
                      type="button"
                      key={m.label}
                      onClick={() => setSelectedMood(m.label)}
                      className={`p-3 rounded-2xl border text-center transition cursor-pointer ${
                        selectedMood === m.label
                          ? 'bg-indigo-500/25 border-indigo-400 text-white'
                          : 'bg-white/5 border-white/10 text-[var(--text-secondary)]'
                      }`}
                    >
                      <div className="text-xl">{m.emoji}</div>
                      <div className="text-xs font-bold mt-1">{m.label}</div>
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={moodNote}
                  onChange={(e) => setMoodNote(e.target.value)}
                  placeholder="Optional note about your mood..."
                  className="input-field w-full text-xs"
                />
                <button type="submit" className="accent-btn w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer">
                  Log Mood Check-in
                </button>
              </form>
            </div>

            {/* Mood History Chart */}
            <div className="glass-card rounded-3xl p-6 space-y-3">
              <h3 className="font-bold text-base">Mood Trend</h3>
              {moodChartData.length === 0 ? (
                <div className="h-44 flex items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>
                  Log mood check-ins to visualize your emotional rhythm.
                </div>
              ) : (
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={moodChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                      <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          border: '1px solid rgba(255,255,255,0.15)',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                      />
                      <Area type="monotone" dataKey="score" stroke="#c084fc" fill="rgba(192,132,252,0.22)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
              <div className="space-y-1.5 max-h-32 overflow-y-auto">
                {state.moodEntries.slice(0, 5).map((m) => (
                  <div key={m.id} className="flex items-center justify-between text-xs p-2 rounded-xl bg-white/5">
                    <span>
                      <strong>{m.mood}</strong> ({formatShortDate(m.date)}) {m.note ? `— ${m.note}` : ''}
                    </span>
                    <button
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          moodEntries: prev.moodEntries.filter((x) => x.id !== m.id),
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
          </div>

          {/* Gratitude Journal */}
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2 font-bold text-base">
              <Heart className="w-5 h-5 text-pink-400" />
              <span>Gratitude Journal</span>
            </div>
            <form onSubmit={saveGratitude} className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
              <input
                type="text"
                value={grat1}
                onChange={(e) => setGrat1(e.target.value)}
                placeholder="1. Grateful for..."
                className="input-field text-xs"
              />
              <input
                type="text"
                value={grat2}
                onChange={(e) => setGrat2(e.target.value)}
                placeholder="2. Grateful for..."
                className="input-field text-xs"
              />
              <input
                type="text"
                value={grat3}
                onChange={(e) => setGrat3(e.target.value)}
                placeholder="3. Grateful for..."
                className="input-field text-xs"
              />
              <button type="submit" className="accent-btn py-2.5 rounded-xl text-xs font-bold cursor-pointer">
                Save Gratitude
              </button>
            </form>

            {state.gratitudeEntries.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {state.gratitudeEntries.map((g) => (
                  <div key={g.id} className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-pink-300">{formatShortDate(g.date)}</span>
                      <button
                        onClick={() =>
                          updateState((prev) => ({
                            ...prev,
                            gratitudeEntries: prev.gratitudeEntries.filter((x) => x.id !== g.id),
                          }))
                        }
                        className="text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <ul className="list-disc list-inside space-y-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {g.items.map((it, i) => (
                        <li key={i}>{it}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'diary' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <h3 className="font-bold text-base">
              {editingDiary ? 'Edit Diary Entry' : 'Write in Personal Diary'}
            </h3>
            <form onSubmit={saveDiary} className="space-y-3">
              <input
                type="text"
                required
                value={diaryTitle}
                onChange={(e) => setDiaryTitle(e.target.value)}
                placeholder="Entry title..."
                className="input-field w-full text-sm"
              />
              <textarea
                rows={7}
                required
                value={diaryContent}
                onChange={(e) => setDiaryContent(e.target.value)}
                placeholder="Write freely... thoughts, breakthroughs, feelings, plans."
                className="input-field w-full text-sm leading-relaxed"
              />
              <div className="flex gap-2">
                {editingDiary && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDiary(null);
                      setDiaryTitle('');
                      setDiaryContent('');
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
                <button type="submit" className="accent-btn flex-1 py-2.5 rounded-xl text-xs font-bold cursor-pointer">
                  {editingDiary ? 'Update Entry' : 'Save Private Entry'}
                </button>
              </div>
            </form>

            {/* Reflections Prompt */}
            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Guided Reflection
              </div>
              <select
                value={reflPrompt}
                onChange={(e) => setReflPrompt(e.target.value)}
                className="input-field w-full text-xs"
              >
                {REFLECTION_PROMPTS.map((p) => (
                  <option key={p} value={p} className="bg-slate-900">
                    {p}
                  </option>
                ))}
              </select>
              <textarea
                rows={2}
                value={reflResponse}
                onChange={(e) => setReflResponse(e.target.value)}
                placeholder="Your reflection..."
                className="input-field w-full text-xs"
              />
              <button
                onClick={() => {
                  if (!reflResponse.trim()) return;
                  updateState((prev) => ({
                    ...prev,
                    reflectionNotes: [
                      { id: uid('refl'), date: today, prompt: reflPrompt, response: reflResponse.trim() },
                      ...prev.reflectionNotes,
                    ],
                  }));
                  setReflResponse('');
                  pushToast('Reflection saved', undefined, 'success');
                }}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
              >
                Save Reflection
              </button>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6 space-y-4">
            <h3 className="font-bold text-base">Your Private Entries &amp; Reflections</h3>
            {state.diaryEntries.length === 0 && state.reflectionNotes.length === 0 ? (
              <p className="text-xs p-4 rounded-xl bg-white/5" style={{ color: 'var(--text-muted)' }}>
                Your diary is empty. Write your first entry whenever you feel ready.
              </p>
            ) : (
              <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                {state.diaryEntries.map((entry) => (
                  <div key={entry.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm">{entry.title}</div>
                        <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          {formatShortDate(entry.date)}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => {
                            setEditingDiary(entry);
                            setDiaryTitle(entry.title);
                            setDiaryContent(entry.content);
                          }}
                          className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() =>
                            updateState((prev) => ({
                              ...prev,
                              diaryEntries: prev.diaryEntries.filter((x) => x.id !== entry.id),
                            }))
                          }
                          className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs whitespace-pre-wrap leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {entry.content}
                    </p>
                  </div>
                ))}

                {state.reflectionNotes.map((r) => (
                  <div key={r.id} className="p-4 rounded-2xl bg-purple-500/10 border border-purple-400/20 space-y-1">
                    <div className="flex justify-between text-[11px] text-purple-200 font-semibold">
                      <span>Reflection • {formatShortDate(r.date)}</span>
                      <button
                        onClick={() =>
                          updateState((prev) => ({
                            ...prev,
                            reflectionNotes: prev.reflectionNotes.filter((x) => x.id !== r.id),
                          }))
                        }
                        className="text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-xs font-bold">{r.prompt}</div>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{r.response}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'affirmations' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <h3 className="font-bold text-base">Daily Affirmations</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newAffirmation.trim()) return;
                updateState((prev) => ({
                  ...prev,
                  affirmations: [
                    { id: uid('aff'), text: newAffirmation.trim(), isCustom: true },
                    ...prev.affirmations,
                  ],
                }));
                setNewAffirmation('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={newAffirmation}
                onChange={(e) => setNewAffirmation(e.target.value)}
                placeholder="Write a personal affirmation..."
                className="input-field text-xs flex-1"
              />
              <button type="submit" className="accent-btn px-4 py-2 rounded-xl text-xs font-bold cursor-pointer">
                <Plus className="w-4 h-4" />
              </button>
            </form>

            <div className="space-y-2.5">
              {state.affirmations.map((a) => (
                <div
                  key={a.id}
                  className="p-4 rounded-2xl bg-gradient-to-r from-indigo-500/15 to-purple-500/15 border border-white/10 flex items-center justify-between gap-3"
                >
                  <p className="text-sm font-medium italic">“{a.text}”</p>
                  <button
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        affirmations: prev.affirmations.filter((x) => x.id !== a.id),
                      }))
                    }
                    className="p-1 text-rose-300 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6 space-y-4">
            <h3 className="font-bold text-base">Self-Care Checklist (Today)</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newSelfCare.trim()) return;
                updateState((prev) => ({
                  ...prev,
                  selfCareTasks: [
                    ...prev.selfCareTasks,
                    { id: uid('sc'), title: newSelfCare.trim(), completedDates: [] },
                  ],
                }));
                setNewSelfCare('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={newSelfCare}
                onChange={(e) => setNewSelfCare(e.target.value)}
                placeholder="Add self-care ritual..."
                className="input-field text-xs flex-1"
              />
              <button type="submit" className="accent-btn px-4 py-2 rounded-xl text-xs font-bold cursor-pointer">
                Add
              </button>
            </form>

            <div className="space-y-2">
              {state.selfCareTasks.map((sc) => {
                const done = sc.completedDates.includes(today);
                return (
                  <div
                    key={sc.id}
                    className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() =>
                          updateState((prev) => ({
                            ...prev,
                            selfCareTasks: prev.selfCareTasks.map((item) =>
                              item.id === sc.id
                                ? {
                                    ...item,
                                    completedDates: done
                                      ? item.completedDates.filter((d) => d !== today)
                                      : [...item.completedDates, today],
                                  }
                                : item
                            ),
                          }))
                        }
                        className={`w-5 h-5 rounded-md border flex items-center justify-center cursor-pointer ${
                          done ? 'bg-emerald-500 border-emerald-400' : 'border-white/30'
                        }`}
                      >
                        {done && <Check className="w-3.5 h-3.5 text-white" />}
                      </button>
                      <span className={`text-sm ${done ? 'line-through opacity-65' : ''}`}>{sc.title}</span>
                    </div>
                    <button
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          selfCareTasks: prev.selfCareTasks.filter((x) => x.id !== sc.id),
                        }))
                      }
                      className="text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
