import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Check,
  Clock,
  GraduationCap,
  Plus,
  Trash2,
  ExternalLink,
  Layers,
  Award,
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
import { StudyCategory } from '../../types';
import { formatShortDate, getLastNDays, toLocalDateString, uid } from '../../utils/date';

const STUDY_CATEGORIES: StudyCategory[] = [
  'Education',
  'Programming',
  'AI/ML',
  'Projects',
  'Internships',
  'Career Preparation',
];

export const StudyCareerModule: React.FC = () => {
  const { state, updateState, pushToast } = useApp();
  const [tab, setTab] = useState<'planner' | 'academics' | 'career'>('planner');
  const today = toLocalDateString();

  // Subject & chapter state
  const [subName, setSubName] = useState('');
  const [subCat, setSubCat] = useState<StudyCategory>('Education');
  const [chapterInput, setChapterInput] = useState<Record<string, string>>({});

  // Study task state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskCat, setTaskCat] = useState<StudyCategory>('Education');
  const [taskDeadline, setTaskDeadline] = useState(today);
  const [taskDay, setTaskDay] = useState('Mon');
  const [taskMins, setTaskMins] = useState(45);

  // Study hours logger
  const [sessionSub, setSessionSub] = useState('');
  const [sessionCat, setSessionCat] = useState<StudyCategory>('Programming');
  const [sessionMins, setSessionMins] = useState(60);

  // Academic event state
  const [acadTitle, setAcadTitle] = useState('');
  const [acadType, setAcadType] = useState<'assignment' | 'exam'>('assignment');
  const [acadSubject, setAcadSubject] = useState('');
  const [acadDeadline, setAcadDeadline] = useState(today);

  // Career states
  const [goalTitle, setGoalTitle] = useState('');
  const [goalCat, setGoalCat] = useState<StudyCategory>('Career Preparation');
  const [goalDate, setGoalDate] = useState(today);

  const [skillName, setSkillName] = useState('');
  const [skillLevel, setSkillLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [skillProgress, setSkillProgress] = useState(40);

  const [resTitle, setResTitle] = useState('');
  const [resType, setResType] = useState<'Course' | 'Certification' | 'Article' | 'Book' | 'Video'>('Course');
  const [resUrl, setResUrl] = useState('');

  const [jobCompany, setJobCompany] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [jobType, setJobType] = useState<'Internship' | 'Full-time' | 'Part-time' | 'Freelance'>('Internship');
  const [jobStatus, setJobStatus] = useState<'Wishlist' | 'Applied' | 'Interviewing' | 'Offer' | 'Rejected'>('Applied');

  const addSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim()) return;
    updateState((prev) => ({
      ...prev,
      studySubjects: [
        ...prev.studySubjects,
        { id: uid('sub'), name: subName.trim(), category: subCat, color: '#8b5cf6', chapters: [] },
      ],
    }));
    setSubName('');
    pushToast('Subject added', subName.trim(), 'success');
  };

  const addChapter = (subjectId: string) => {
    const ch = (chapterInput[subjectId] || '').trim();
    if (!ch) return;
    updateState((prev) => ({
      ...prev,
      studySubjects: prev.studySubjects.map((s) =>
        s.id === subjectId
          ? { ...s, chapters: [...s.chapters, { id: uid('chap'), title: ch, completed: false }] }
          : s
      ),
    }));
    setChapterInput((prev) => ({ ...prev, [subjectId]: '' }));
  };

  const toggleChapter = (subjectId: string, chapterId: string) => {
    updateState((prev) => ({
      ...prev,
      studySubjects: prev.studySubjects.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              chapters: s.chapters.map((c) =>
                c.id === chapterId ? { ...c, completed: !c.completed } : c
              ),
            }
          : s
      ),
    }));
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    updateState((prev) => ({
      ...prev,
      studyTasks: [
        {
          id: uid('stask'),
          title: taskTitle.trim(),
          category: taskCat,
          deadline: taskDeadline,
          scheduledDay: taskDay,
          estimatedMinutes: Number(taskMins) || 30,
          completed: false,
          createdAt: today,
        },
        ...prev.studyTasks,
      ],
    }));
    setTaskTitle('');
    pushToast('Study task created', undefined, 'success');
  };

  const logStudySession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionSub.trim() || sessionMins <= 0) return;
    updateState((prev) => ({
      ...prev,
      studySessions: [
        {
          id: uid('ssess'),
          subjectName: sessionSub.trim(),
          category: sessionCat,
          minutes: Number(sessionMins),
          date: today,
        },
        ...prev.studySessions,
      ],
    }));
    setSessionSub('');
    pushToast('Study hours logged', `${sessionMins} mins added`, 'success');
  };

  const addAcademicEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!acadTitle.trim()) return;
    const evId = uid('acad');
    updateState((prev) => ({
      ...prev,
      academicEvents: [
        {
          id: evId,
          title: acadTitle.trim(),
          type: acadType,
          subject: acadSubject.trim() || 'General',
          deadline: acadDeadline,
          completed: false,
        },
        ...prev.academicEvents,
      ],
      calendarEvents: [
        ...prev.calendarEvents,
        {
          id: uid('cal'),
          title: `[${acadType === 'exam' ? 'Exam' : 'Assignment'}] ${acadTitle.trim()}`,
          date: acadDeadline,
          type: acadType,
          description: acadSubject.trim(),
          reminderEnabled: true,
          completed: false,
        },
      ],
    }));
    setAcadTitle('');
    setAcadSubject('');
    pushToast('Academic event added', 'Synced to Calendar as well.', 'success');
  };

  const studyChartData = useMemo(() => {
    return getLastNDays(7, today).map((d) => {
      const mins = state.studySessions
        .filter((s) => s.date === d)
        .reduce((acc, s) => acc + s.minutes, 0);
      return {
        date: formatShortDate(d),
        hours: Number((mins / 60).toFixed(2)),
      };
    });
  }, [state.studySessions, today]);

  const totalHours = (
    state.studySessions.reduce((acc, s) => acc + s.minutes, 0) / 60
  ).toFixed(1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Study &amp; Career Hub</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Plan subjects, assignments, exams, skills, certifications, and applications.
          </p>
        </div>
        <div className="flex gap-1.5 glass-card p-1 rounded-2xl self-start">
          {(
            [
              { id: 'planner', label: 'Study Planner', icon: BookOpen },
              { id: 'academics', label: 'Assignments & Exams', icon: GraduationCap },
              { id: 'career', label: 'Career & Skills', icon: Briefcase },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                  tab === t.id ? 'accent-btn' : 'text-[var(--text-secondary)] hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'planner' && (
        <div className="space-y-6">
          {/* Quick stats + Log study hours */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 font-bold text-base">
                <Clock className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                <span>Log Study Session</span>
              </div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Total logged study time: <strong className="text-white">{totalHours} hrs</strong>
              </div>
              <form onSubmit={logStudySession} className="space-y-3">
                <input
                  type="text"
                  required
                  value={sessionSub}
                  onChange={(e) => setSessionSub(e.target.value)}
                  placeholder="Subject or topic studied"
                  className="input-field w-full text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={sessionCat}
                    onChange={(e) => setSessionCat(e.target.value as StudyCategory)}
                    className="input-field text-xs"
                  >
                    {STUDY_CATEGORIES.map((c) => (
                      <option key={c} value={c} className="bg-slate-900">
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={5}
                    max={600}
                    value={sessionMins}
                    onChange={(e) => setSessionMins(Number(e.target.value))}
                    placeholder="Minutes"
                    className="input-field text-xs"
                  />
                </div>
                <button type="submit" className="accent-btn w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer">
                  + Log Study Time
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 glass-card rounded-2xl p-5">
              <h3 className="font-bold text-base mb-3">Last 7 Days Study Hours</h3>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={studyChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} unit="h" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: '1px solid rgba(255,255,255,0.15)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="hours" name="Hours" fill="#a855f7" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Subjects & Chapters */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-bold text-base">
                <Layers className="w-5 h-5 text-indigo-300" />
                <span>Subjects &amp; Chapters</span>
              </div>
              <form onSubmit={addSubject} className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  placeholder="Add subject (e.g., Machine Learning)"
                  className="input-field text-xs w-56"
                />
                <select
                  value={subCat}
                  onChange={(e) => setSubCat(e.target.value as StudyCategory)}
                  className="input-field text-xs"
                >
                  {STUDY_CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-slate-900">
                      {c}
                    </option>
                  ))}
                </select>
                <button type="submit" className="accent-btn px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer">
                  + Subject
                </button>
              </form>
            </div>

            {state.studySubjects.length === 0 ? (
              <p className="text-xs p-4 rounded-xl bg-white/5" style={{ color: 'var(--text-muted)' }}>
                No subjects added yet. Add a subject to organize its chapters and topics.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.studySubjects.map((sub) => {
                  const done = sub.chapters.filter((c) => c.completed).length;
                  const pct = sub.chapters.length > 0 ? Math.round((done / sub.chapters.length) * 100) : 0;
                  return (
                    <div key={sub.id} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-bold text-sm">{sub.name}</div>
                          <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                            {sub.category} • {done}/{sub.chapters.length} chapters ({pct}%)
                          </div>
                        </div>
                        <button
                          onClick={() =>
                            updateState((prev) => ({
                              ...prev,
                              studySubjects: prev.studySubjects.filter((s) => s.id !== sub.id),
                            }))
                          }
                          className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-300 cursor-pointer"
                          aria-label="Delete subject"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        {sub.chapters.map((ch) => (
                          <div key={ch.id} className="flex items-center gap-2 text-xs">
                            <button
                              onClick={() => toggleChapter(sub.id, ch.id)}
                              className={`w-4 h-4 rounded border flex items-center justify-center cursor-pointer ${
                                ch.completed ? 'bg-emerald-500 border-emerald-400' : 'border-white/30'
                              }`}
                            >
                              {ch.completed && <Check className="w-3 h-3 text-white" />}
                            </button>
                            <span className={ch.completed ? 'line-through opacity-60' : ''}>{ch.title}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={chapterInput[sub.id] || ''}
                          onChange={(e) =>
                            setChapterInput((prev) => ({ ...prev, [sub.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addChapter(sub.id);
                            }
                          }}
                          placeholder="Add chapter / topic..."
                          className="input-field flex-1 text-xs py-1.5"
                        />
                        <button
                          type="button"
                          onClick={() => addChapter(sub.id)}
                          className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Study Tasks & Weekly Schedule */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-base">Study Tasks &amp; Weekly Schedule</h3>
            <form onSubmit={addTask} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
              <input
                type="text"
                required
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Study task title..."
                className="input-field text-xs lg:col-span-2"
              />
              <select
                value={taskCat}
                onChange={(e) => setTaskCat(e.target.value as StudyCategory)}
                className="input-field text-xs"
              >
                {STUDY_CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-slate-900">
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={taskDay}
                onChange={(e) => setTaskDay(e.target.value)}
                className="input-field text-xs"
              >
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                  <option key={d} value={d} className="bg-slate-900">
                    {d}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={taskDeadline}
                onChange={(e) => setTaskDeadline(e.target.value)}
                className="input-field text-xs"
              />
              <button type="submit" className="accent-btn py-2 px-4 rounded-xl text-xs font-bold cursor-pointer">
                + Add Task
              </button>
            </form>

            {state.studyTasks.length === 0 ? (
              <p className="text-xs p-4 rounded-xl bg-white/5" style={{ color: 'var(--text-muted)' }}>
                No study tasks yet.
              </p>
            ) : (
              <div className="space-y-2">
                {state.studyTasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        onClick={() =>
                          updateState((prev) => ({
                            ...prev,
                            studyTasks: prev.studyTasks.map((item) =>
                              item.id === t.id
                                ? {
                                    ...item,
                                    completed: !item.completed,
                                    completedAt: !item.completed ? new Date().toISOString() : undefined,
                                  }
                                : item
                            ),
                          }))
                        }
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer ${
                          t.completed ? 'bg-emerald-500 border-emerald-400' : 'border-white/30'
                        }`}
                      >
                        {t.completed && <Check className="w-3.5 h-3.5 text-white" />}
                      </button>
                      <div className="min-w-0">
                        <div className={`text-sm font-semibold truncate ${t.completed ? 'line-through opacity-60' : ''}`}>
                          {t.title}
                        </div>
                        <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          {t.category} • {t.scheduledDay} • Due {t.deadline}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          studyTasks: prev.studyTasks.filter((item) => item.id !== t.id),
                        }))
                      }
                      className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'academics' && (
        <div className="glass-card rounded-2xl p-5 space-y-5">
          <h3 className="font-bold text-base">Assignments &amp; Examinations</h3>
          <form onSubmit={addAcademicEvent} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            <input
              type="text"
              required
              value={acadTitle}
              onChange={(e) => setAcadTitle(e.target.value)}
              placeholder="Assignment or Exam title..."
              className="input-field text-xs lg:col-span-2"
            />
            <select
              value={acadType}
              onChange={(e) => setAcadType(e.target.value as 'assignment' | 'exam')}
              className="input-field text-xs"
            >
              <option value="assignment" className="bg-slate-900">Assignment</option>
              <option value="exam" className="bg-slate-900">Examination</option>
            </select>
            <input
              type="text"
              value={acadSubject}
              onChange={(e) => setAcadSubject(e.target.value)}
              placeholder="Subject"
              className="input-field text-xs"
            />
            <div className="flex gap-2">
              <input
                type="date"
                value={acadDeadline}
                onChange={(e) => setAcadDeadline(e.target.value)}
                className="input-field text-xs flex-1"
              />
              <button type="submit" className="accent-btn px-3.5 rounded-xl text-xs font-bold cursor-pointer">
                Add
              </button>
            </div>
          </form>

          {state.academicEvents.length === 0 ? (
            <p className="text-xs p-4 rounded-xl bg-white/5" style={{ color: 'var(--text-muted)' }}>
              No upcoming assignments or exams added yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {state.academicEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          academicEvents: prev.academicEvents.map((x) =>
                            x.id === ev.id ? { ...x, completed: !x.completed } : x
                          ),
                        }))
                      }
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer ${
                        ev.completed ? 'bg-emerald-500 border-emerald-400' : 'border-white/30'
                      }`}
                    >
                      {ev.completed && <Check className="w-3.5 h-3.5 text-white" />}
                    </button>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                            ev.type === 'exam'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-indigo-500/20 text-indigo-300'
                          }`}
                        >
                          {ev.type}
                        </span>
                        <span className={`font-bold text-sm truncate ${ev.completed ? 'line-through opacity-60' : ''}`}>
                          {ev.title}
                        </span>
                      </div>
                      <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                        {ev.subject} • Due {ev.deadline}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        academicEvents: prev.academicEvents.filter((x) => x.id !== ev.id),
                      }))
                    }
                    className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'career' && (
        <div className="space-y-6">
          {/* Career Goals & Skills */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <h3 className="font-bold text-base">Career Goals</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!goalTitle.trim()) return;
                  updateState((prev) => ({
                    ...prev,
                    careerGoals: [
                      {
                        id: uid('cg'),
                        title: goalTitle.trim(),
                        category: goalCat,
                        targetDate: goalDate,
                        status: 'In Progress',
                      },
                      ...prev.careerGoals,
                    ],
                  }));
                  setGoalTitle('');
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  type="text"
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="Career goal (e.g., Land AI/ML Internship)"
                  className="input-field text-xs flex-1 min-w-[180px]"
                />
                <input
                  type="date"
                  value={goalDate}
                  onChange={(e) => setGoalDate(e.target.value)}
                  className="input-field text-xs"
                />
                <button type="submit" className="accent-btn px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer">
                  + Goal
                </button>
              </form>
              <div className="space-y-2">
                {state.careerGoals.map((cg) => (
                  <div key={cg.id} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold">{cg.title}</div>
                      <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Target: {cg.targetDate}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={cg.status}
                        onChange={(e) =>
                          updateState((prev) => ({
                            ...prev,
                            careerGoals: prev.careerGoals.map((x) =>
                              x.id === cg.id ? { ...x, status: e.target.value as typeof cg.status } : x
                            ),
                          }))
                        }
                        className="input-field text-[11px] py-1 px-2"
                      >
                        <option value="Planning" className="bg-slate-900">Planning</option>
                        <option value="In Progress" className="bg-slate-900">In Progress</option>
                        <option value="Achieved" className="bg-slate-900">Achieved</option>
                      </select>
                      <button
                        onClick={() =>
                          updateState((prev) => ({
                            ...prev,
                            careerGoals: prev.careerGoals.filter((x) => x.id !== cg.id),
                          }))
                        }
                        className="p-1 text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Skills Tracker */}
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <h3 className="font-bold text-base">Skills Being Learned</h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!skillName.trim()) return;
                  updateState((prev) => ({
                    ...prev,
                    skills: [
                      ...prev.skills,
                      {
                        id: uid('sk'),
                        name: skillName.trim(),
                        category: 'Programming',
                        level: skillLevel,
                        progress: skillProgress,
                      },
                    ],
                  }));
                  setSkillName('');
                }}
                className="flex flex-wrap gap-2"
              >
                <input
                  type="text"
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                  placeholder="Skill (e.g., TypeScript, PyTorch)"
                  className="input-field text-xs flex-1 min-w-[150px]"
                />
                <select
                  value={skillLevel}
                  onChange={(e) => setSkillLevel(e.target.value as typeof skillLevel)}
                  className="input-field text-xs"
                >
                  <option value="Beginner" className="bg-slate-900">Beginner</option>
                  <option value="Intermediate" className="bg-slate-900">Intermediate</option>
                  <option value="Advanced" className="bg-slate-900">Advanced</option>
                </select>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={skillProgress}
                  onChange={(e) => setSkillProgress(Number(e.target.value))}
                  className="input-field text-xs w-16"
                />
                <button type="submit" className="accent-btn px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer">
                  + Skill
                </button>
              </form>
              <div className="space-y-2.5">
                {state.skills.map((sk) => (
                  <div key={sk.id} className="p-3 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-bold">{sk.name} ({sk.level})</span>
                      <div className="flex items-center gap-2">
                        <span>{sk.progress}%</span>
                        <button
                          onClick={() =>
                            updateState((prev) => ({
                              ...prev,
                              skills: prev.skills.filter((x) => x.id !== sk.id),
                            }))
                          }
                          className="text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={sk.progress}
                      onChange={(e) =>
                        updateState((prev) => ({
                          ...prev,
                          skills: prev.skills.map((x) =>
                            x.id === sk.id ? { ...x, progress: Number(e.target.value) } : x
                          ),
                        }))
                      }
                      className="w-full accent-purple-500 cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Learning Resources & Certifications */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 font-bold text-base">
              <Award className="w-5 h-5 text-amber-300" />
              <span>Courses, Certifications &amp; Learning Resources</span>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!resTitle.trim()) return;
                updateState((prev) => ({
                  ...prev,
                  learningResources: [
                    {
                      id: uid('res'),
                      title: resTitle.trim(),
                      type: resType,
                      url: resUrl.trim() || undefined,
                      category: 'Career Preparation',
                      status: 'In Progress',
                    },
                    ...prev.learningResources,
                  ],
                }));
                setResTitle('');
                setResUrl('');
              }}
              className="grid grid-cols-1 sm:grid-cols-4 gap-2.5"
            >
              <input
                type="text"
                required
                value={resTitle}
                onChange={(e) => setResTitle(e.target.value)}
                placeholder="Course, certification, or resource..."
                className="input-field text-xs sm:col-span-2"
              />
              <select
                value={resType}
                onChange={(e) => setResType(e.target.value as typeof resType)}
                className="input-field text-xs"
              >
                <option value="Course" className="bg-slate-900">Course</option>
                <option value="Certification" className="bg-slate-900">Certification</option>
                <option value="Book" className="bg-slate-900">Book</option>
                <option value="Article" className="bg-slate-900">Article</option>
                <option value="Video" className="bg-slate-900">Video</option>
              </select>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={resUrl}
                  onChange={(e) => setResUrl(e.target.value)}
                  placeholder="Optional URL"
                  className="input-field text-xs flex-1"
                />
                <button type="submit" className="accent-btn px-3.5 rounded-xl text-xs font-bold cursor-pointer">
                  Add
                </button>
              </div>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {state.learningResources.map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{r.title}</div>
                    <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      <span>{r.type}</span>
                      {r.url && (
                        <a
                          href={r.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 text-indigo-300 hover:underline"
                        >
                          Open <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={r.status}
                      onChange={(e) =>
                        updateState((prev) => ({
                          ...prev,
                          learningResources: prev.learningResources.map((x) =>
                            x.id === r.id ? { ...x, status: e.target.value as typeof r.status } : x
                          ),
                        }))
                      }
                      className="input-field text-[11px] py-1 px-2"
                    >
                      <option value="To Start" className="bg-slate-900">To Start</option>
                      <option value="In Progress" className="bg-slate-900">In Progress</option>
                      <option value="Completed" className="bg-slate-900">Completed</option>
                    </select>
                    <button
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          learningResources: prev.learningResources.filter((x) => x.id !== r.id),
                        }))
                      }
                      className="text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Job & Internship Applications */}
          <div className="glass-card rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-base">Job &amp; Internship Applications</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!jobCompany.trim() || !jobRole.trim()) return;
                updateState((prev) => ({
                  ...prev,
                  jobApplications: [
                    {
                      id: uid('job'),
                      company: jobCompany.trim(),
                      role: jobRole.trim(),
                      type: jobType,
                      status: jobStatus,
                      appliedDate: today,
                    },
                    ...prev.jobApplications,
                  ],
                }));
                setJobCompany('');
                setJobRole('');
              }}
              className="grid grid-cols-1 sm:grid-cols-5 gap-2.5"
            >
              <input
                type="text"
                required
                value={jobCompany}
                onChange={(e) => setJobCompany(e.target.value)}
                placeholder="Company"
                className="input-field text-xs"
              />
              <input
                type="text"
                required
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                placeholder="Role"
                className="input-field text-xs"
              />
              <select
                value={jobType}
                onChange={(e) => setJobType(e.target.value as typeof jobType)}
                className="input-field text-xs"
              >
                <option value="Internship" className="bg-slate-900">Internship</option>
                <option value="Full-time" className="bg-slate-900">Full-time</option>
                <option value="Part-time" className="bg-slate-900">Part-time</option>
                <option value="Freelance" className="bg-slate-900">Freelance</option>
              </select>
              <select
                value={jobStatus}
                onChange={(e) => setJobStatus(e.target.value as typeof jobStatus)}
                className="input-field text-xs"
              >
                <option value="Wishlist" className="bg-slate-900">Wishlist</option>
                <option value="Applied" className="bg-slate-900">Applied</option>
                <option value="Interviewing" className="bg-slate-900">Interviewing</option>
                <option value="Offer" className="bg-slate-900">Offer</option>
                <option value="Rejected" className="bg-slate-900">Rejected</option>
              </select>
              <button type="submit" className="accent-btn py-2 rounded-xl text-xs font-bold cursor-pointer">
                + Application
              </button>
            </form>

            <div className="space-y-2">
              {state.jobApplications.map((app) => (
                <div
                  key={app.id}
                  className="p-3 rounded-xl bg-white/5 border border-white/10 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-sm font-bold">{app.role} — {app.company}</div>
                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {app.type} • Updated {app.appliedDate}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={app.status}
                      onChange={(e) =>
                        updateState((prev) => ({
                          ...prev,
                          jobApplications: prev.jobApplications.map((x) =>
                            x.id === app.id ? { ...x, status: e.target.value as typeof app.status } : x
                          ),
                        }))
                      }
                      className="input-field text-xs py-1 px-2.5"
                    >
                      <option value="Wishlist" className="bg-slate-900">Wishlist</option>
                      <option value="Applied" className="bg-slate-900">Applied</option>
                      <option value="Interviewing" className="bg-slate-900">Interviewing</option>
                      <option value="Offer" className="bg-slate-900">Offer</option>
                      <option value="Rejected" className="bg-slate-900">Rejected</option>
                    </select>
                    <button
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          jobApplications: prev.jobApplications.filter((x) => x.id !== app.id),
                        }))
                      }
                      className="p-1.5 text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
