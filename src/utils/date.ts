export function toLocalDateString(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return toLocalDateString(dt);
}

export function getLastNDays(n: number, endDateStr = toLocalDateString()): string[] {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    days.push(addDays(endDateStr, -i));
  }
  return days;
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function getDayOfWeekIndex(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).getDay(); // 0=Sun..6=Sat
}

export function getStartOfWeek(date: Date = new Date()): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
  copy.setDate(copy.getDate() - day);
  return copy;
}

export function isHabitScheduledOnDate(
  scheduleType: 'daily' | 'selected',
  daysOfWeek: number[],
  dateStr: string
): boolean {
  if (scheduleType === 'daily') return true;
  return daysOfWeek.includes(getDayOfWeekIndex(dateStr));
}

export function computeHabitStreak(
  completedDates: string[],
  scheduleType: 'daily' | 'selected',
  daysOfWeek: number[],
  todayStr = toLocalDateString()
): { current: number; best: number } {
  const set = new Set(completedDates);
  if (set.size === 0) return { current: 0, best: 0 };

  // Compute current streak backwards from today (if today isn't completed yet, allow yesterday to keep streak alive)
  let current = 0;
  let cursor = todayStr;
  if (!set.has(cursor)) {
    cursor = addDays(todayStr, -1);
  }
  for (let i = 0; i < 730; i++) {
    const scheduled = isHabitScheduledOnDate(scheduleType, daysOfWeek, cursor);
    if (scheduled) {
      if (set.has(cursor)) {
        current++;
      } else {
        break;
      }
    } else if (set.has(cursor)) {
      current++;
    }
    cursor = addDays(cursor, -1);
  }

  // Compute best streak across sorted completed dates
  const sorted = [...set].sort();
  let best = 0;
  if (sorted.length > 0) {
    let run = 0;
    let prev = sorted[0];
    for (let i = 0; i < sorted.length; i++) {
      const cur = sorted[i];
      if (i === 0) {
        run = 1;
      } else {
        // Check if every scheduled day between prev and cur (exclusive) was skipped only because unscheduled
        let broken = false;
        let check = addDays(prev, 1);
        let guard = 0;
        while (check < cur && guard < 400) {
          if (isHabitScheduledOnDate(scheduleType, daysOfWeek, check)) {
            broken = true;
            break;
          }
          check = addDays(check, 1);
          guard++;
        }
        run = broken ? 1 : run + 1;
      }
      if (run > best) best = run;
      prev = cur;
    }
  }

  return { current, best: Math.max(best, current) };
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
