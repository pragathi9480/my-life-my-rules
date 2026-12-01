import React, { useMemo, useState } from 'react';
import {
  Bell,
  Calendar as CalIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Info,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CalendarEvent, CalendarEventType } from '../../types';
import { addDays, formatShortDate, getStartOfWeek, toLocalDateString, uid } from '../../utils/date';

const EVENT_COLORS: Record<CalendarEventType, string> = {
  personal: 'bg-indigo-500/25 text-indigo-200 border-indigo-400/40',
  college: 'bg-sky-500/25 text-sky-200 border-sky-400/40',
  assignment: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
  exam: 'bg-rose-500/25 text-rose-200 border-rose-400/40',
  birthday: 'bg-pink-500/25 text-pink-200 border-pink-400/40',
  reminder: 'bg-purple-500/25 text-purple-200 border-purple-400/40',
};

export const CalendarModule: React.FC = () => {
  const { state, updateState, pushToast } = useApp();
  const today = toLocalDateString();

  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [cursorDate, setCursorDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(today);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);

  // Event form
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('');
  const [type, setType] = useState<CalendarEventType>('personal');
  const [desc, setDesc] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(true);

  const notificationSupported = typeof Notification !== 'undefined';
  const [permState, setPermState] = useState<string>(() =>
    notificationSupported ? Notification.permission : 'unsupported'
  );

  const requestNotificationPermission = async () => {
    if (!notificationSupported) {
      pushToast('Notifications unavailable', 'Your browser does not support Web Notifications.', 'warning');
      return;
    }
    try {
      const res = await Notification.requestPermission();
      setPermState(res);
      if (res === 'granted') {
        updateState((prev) => ({
          ...prev,
          profile: { ...prev.profile, notificationsEnabled: true },
        }));
        new Notification('MY LIFE, MY RULES', {
          body: 'Browser reminders are now enabled while this app is open!',
        });
      }
    } catch {
      pushToast('Permission request blocked', undefined, 'warning');
    }
  };

  const openNewEvent = (forDate = selectedDay) => {
    setEditing(null);
    setTitle('');
    setDate(forDate);
    setTime('');
    setType('personal');
    setDesc('');
    setReminderEnabled(true);
    setModalOpen(true);
  };

  const openEditEvent = (ev: CalendarEvent) => {
    setEditing(ev);
    setTitle(ev.title);
    setDate(ev.date);
    setTime(ev.time || '');
    setType(ev.type);
    setDesc(ev.description || '');
    setReminderEnabled(ev.reminderEnabled);
    setModalOpen(true);
  };

  const saveEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editing) {
      updateState((prev) => ({
        ...prev,
        calendarEvents: prev.calendarEvents.map((x) =>
          x.id === editing.id
            ? {
                ...x,
                title: title.trim(),
                date,
                time: time || undefined,
                type,
                description: desc.trim() || undefined,
                reminderEnabled,
              }
            : x
        ),
      }));
      pushToast('Event updated', undefined, 'success');
    } else {
      updateState((prev) => ({
        ...prev,
        calendarEvents: [
          ...prev.calendarEvents,
          {
            id: uid('cal'),
            title: title.trim(),
            date,
            time: time || undefined,
            type,
            description: desc.trim() || undefined,
            reminderEnabled,
            completed: false,
          },
        ],
      }));
      pushToast('Event added', `${title.trim()} on ${date}`, 'success');
    }
    setModalOpen(false);
  };

  // Month grid calculation
  const monthDays = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: { dateStr: string; dayNum: number; inMonth: boolean }[] = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const dt = new Date(year, month, -i);
      cells.push({ dateStr: toLocalDateString(dt), dayNum: dt.getDate(), inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(year, month, d);
      cells.push({ dateStr: toLocalDateString(dt), dayNum: d, inMonth: true });
    }
    while (cells.length % 7 !== 0) {
      const idx = cells.length - (startOffset + daysInMonth) + 1;
      const dt = new Date(year, month + 1, idx);
      cells.push({ dateStr: toLocalDateString(dt), dayNum: dt.getDate(), inMonth: false });
    }
    return cells;
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const start = getStartOfWeek(new Date(`${selectedDay}T00:00:00`));
    return Array.from({ length: 7 }, (_, i) => addDays(toLocalDateString(start), i));
  }, [selectedDay]);

  const upcomingDeadlines = useMemo(
    () =>
      state.calendarEvents
        .filter((e) => e.date >= today && !e.completed)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 6),
    [state.calendarEvents, today]
  );

  const selectedDayEvents = useMemo(
    () =>
      state.calendarEvents
        .filter((e) => e.date === selectedDay)
        .sort((a, b) => (a.time || '23:59').localeCompare(b.time || '23:59')),
    [state.calendarEvents, selectedDay]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Calendar &amp; Reminders</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Manage personal events, college schedules, exams, birthdays, and reminders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1 glass-card p-1 rounded-xl">
            {(['month', 'week', 'day'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setViewMode(m)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                  viewMode === m ? 'accent-btn' : 'text-[var(--text-secondary)]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <button
            onClick={() => openNewEvent(selectedDay)}
            className="accent-btn px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Event
          </button>
        </div>
      </div>

      {/* Browser Notification Notice */}
      <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <Info className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-white">Browser Notifications ({permState}): </span>
            {notificationSupported
              ? 'Web notifications work when the browser is open. Without a cloud push server, background OS alerts cannot fire while the browser tab is completely closed.'
              : 'This browser/device does not support Web Notifications API.'}
          </div>
        </div>
        {notificationSupported && permState !== 'granted' && (
          <button
            onClick={requestNotificationPermission}
            className="px-3.5 py-2 rounded-xl bg-indigo-500/25 border border-indigo-400/40 text-xs font-bold text-indigo-200 hover:bg-indigo-500/35 shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5" /> Enable Alerts
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Calendar Area */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-5 space-y-4">
          {viewMode === 'month' && (
            <>
              <div className="flex items-center justify-between">
                <button
                  onClick={() =>
                    setCursorDate(new Date(cursorDate.getFullYear(), cursorDate.getMonth() - 1, 1))
                  }
                  className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <h2 className="font-bold text-base">
                  {cursorDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                </h2>
                <button
                  onClick={() =>
                    setCursorDate(new Date(cursorDate.getFullYear(), cursorDate.getMonth() + 1, 1))
                  }
                  className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d} className="py-1">{d}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {monthDays.map((cell) => {
                  const dayEvents = state.calendarEvents.filter((e) => e.date === cell.dateStr);
                  const isToday = cell.dateStr === today;
                  const isSelected = cell.dateStr === selectedDay;
                  return (
                    <button
                      key={cell.dateStr}
                      onClick={() => setSelectedDay(cell.dateStr)}
                      className={`min-h-[64px] sm:min-h-[78px] p-1.5 rounded-xl border text-left flex flex-col justify-between transition cursor-pointer ${
                        isSelected
                          ? 'border-purple-400 bg-purple-500/20'
                          : isToday
                          ? 'border-amber-400/50 bg-amber-500/10'
                          : 'border-white/5 bg-white/3 hover:bg-white/8'
                      } ${cell.inMonth ? '' : 'opacity-40'}`}
                    >
                      <span className={`text-xs font-bold ${isToday ? 'text-amber-300' : ''}`}>
                        {cell.dayNum}
                      </span>
                      <div className="space-y-0.5 w-full">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <div
                            key={ev.id}
                            className={`text-[9px] px-1 py-0.5 rounded truncate border ${EVENT_COLORS[ev.type]}`}
                          >
                            {ev.title}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <div className="text-[9px] text-[var(--text-muted)]">+{dayEvents.length - 2} more</div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {viewMode === 'week' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setSelectedDay(addDays(selectedDay, -7))}
                  className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <h2 className="font-bold text-sm">
                  Week of {formatShortDate(weekDays[0])} – {formatShortDate(weekDays[6])}
                </h2>
                <button
                  onClick={() => setSelectedDay(addDays(selectedDay, 7))}
                  className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2">
                {weekDays.map((d) => {
                  const evs = state.calendarEvents.filter((e) => e.date === d);
                  return (
                    <div
                      key={d}
                      onClick={() => setSelectedDay(d)}
                      className={`p-3 rounded-2xl border cursor-pointer ${
                        d === selectedDay ? 'border-purple-400 bg-purple-500/15' : 'border-white/10 bg-white/5'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold">
                          {new Date(`${d}T00:00:00`).toLocaleDateString(undefined, {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openNewEvent(d);
                          }}
                          className="text-[11px] text-indigo-300 hover:underline cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                      {evs.length === 0 ? (
                        <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>No events</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {evs.map((ev) => (
                            <span key={ev.id} className={`text-[11px] px-2 py-0.5 rounded-lg border ${EVENT_COLORS[ev.type]}`}>
                              {ev.time ? `${ev.time} ` : ''}{ev.title}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {viewMode === 'day' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setSelectedDay(addDays(selectedDay, -1))}
                  className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <h2 className="font-bold text-base">
                  {new Date(`${selectedDay}T00:00:00`).toLocaleDateString(undefined, {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}
                </h2>
                <button
                  onClick={() => setSelectedDay(addDays(selectedDay, 1))}
                  className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              {selectedDayEvents.length === 0 ? (
                <p className="text-xs p-5 rounded-xl bg-white/5 text-center" style={{ color: 'var(--text-muted)' }}>
                  Nothing scheduled for this day yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {selectedDayEvents.map((ev) => (
                    <div key={ev.id} className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-sm">{ev.title}</div>
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          {ev.time || 'All day'} • {ev.type}
                        </div>
                      </div>
                      <button onClick={() => openEditEvent(ev)} className="text-xs text-indigo-300 cursor-pointer">
                        Edit
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Panel: Selected Day + Upcoming Deadlines */}
        <div className="space-y-5">
          <div className="glass-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                <CalIcon className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                <span>{selectedDay === today ? "Today's Schedule" : `Events on ${formatShortDate(selectedDay)}`}</span>
              </div>
              <button
                onClick={() => openNewEvent(selectedDay)}
                className="text-xs font-semibold text-indigo-300 hover:underline cursor-pointer"
              >
                + Add
              </button>
            </div>
            {selectedDayEvents.length === 0 ? (
              <p className="text-xs p-3 rounded-xl bg-white/5" style={{ color: 'var(--text-muted)' }}>
                No events on this date.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedDayEvents.map((ev) => (
                  <div key={ev.id} className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <button
                          onClick={() =>
                            updateState((prev) => ({
                              ...prev,
                              calendarEvents: prev.calendarEvents.map((x) =>
                                x.id === ev.id ? { ...x, completed: !x.completed } : x
                              ),
                            }))
                          }
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                            ev.completed ? 'bg-emerald-500 border-emerald-400' : 'border-white/30'
                          }`}
                        >
                          {ev.completed && <Check className="w-3 h-3 text-white" />}
                        </button>
                        <span className={`font-bold text-xs truncate ${ev.completed ? 'line-through opacity-60' : ''}`}>
                          {ev.title}
                        </span>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button onClick={() => openEditEvent(ev)} className="p-1 hover:bg-white/10 rounded cursor-pointer">
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() =>
                            updateState((prev) => ({
                              ...prev,
                              calendarEvents: prev.calendarEvents.filter((x) => x.id !== ev.id),
                            }))
                          }
                          className="p-1 text-rose-300 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      <span className={`px-2 py-0.5 rounded-full border capitalize ${EVENT_COLORS[ev.type]}`}>
                        {ev.type}
                      </span>
                      {ev.time && <span>{ev.time}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-sm">Upcoming Deadlines &amp; Dates</h3>
            {upcomingDeadlines.length === 0 ? (
              <p className="text-xs p-3 rounded-xl bg-white/5" style={{ color: 'var(--text-muted)' }}>
                No upcoming deadlines.
              </p>
            ) : (
              <div className="space-y-2">
                {upcomingDeadlines.map((ev) => (
                  <div key={ev.id} className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{ev.title}</div>
                      <div style={{ color: 'var(--text-muted)' }}>{formatShortDate(ev.date)}</div>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border capitalize ${EVENT_COLORS[ev.type]}`}>
                      {ev.type}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Event Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
          <div className="glass-strong rounded-2xl max-w-md w-full p-6 border border-white/15 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">{editing ? 'Edit Event' : 'Add Calendar Event'}</h3>
              <button onClick={() => setModalOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={saveEvent} className="space-y-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Event title..."
                className="input-field w-full text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="input-field text-xs"
                />
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="input-field text-xs"
                />
              </div>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as CalendarEventType)}
                className="input-field w-full text-xs"
              >
                <option value="personal" className="bg-slate-900">Personal Event</option>
                <option value="college" className="bg-slate-900">College Event</option>
                <option value="assignment" className="bg-slate-900">Assignment</option>
                <option value="exam" className="bg-slate-900">Examination</option>
                <option value="birthday" className="bg-slate-900">Birthday / Special Date</option>
                <option value="reminder" className="bg-slate-900">Custom Reminder</option>
              </select>
              <textarea
                rows={2}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder="Notes or location..."
                className="input-field w-full text-xs"
              />
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={reminderEnabled}
                  onChange={(e) => setReminderEnabled(e.target.checked)}
                />
                <span>Highlight in upcoming reminders</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="accent-btn px-5 py-2 rounded-xl text-xs font-bold cursor-pointer">
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
