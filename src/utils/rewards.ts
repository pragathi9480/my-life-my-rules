import { ACHIEVEMENT_CATALOG } from '../data/defaults';
import { AppState, RewardLogEntry } from '../types';
import { computeHabitStreak, uid } from './date';

/**
 * Evaluates genuine completed actions against one-time milestones.
 * Anti-exploit guarantee:
 * - Each achievement ID is tracked in `awardedMilestoneIds` and can NEVER be awarded twice,
 *   even if the user toggles a habit off/on or edits an entry.
 */
export function evaluateAchievements(state: AppState): {
  nextAchievements: AppState['achievements'];
  newlyUnlocked: string[];
} {
  const awarded = new Set(state.achievements.awardedMilestoneIds);
  const unlockedBadges = new Set(state.achievements.unlockedBadgeIds);
  let points = state.achievements.points;
  let stars = state.achievements.stars;
  const newLogs: RewardLogEntry[] = [];
  const newlyUnlocked: string[] = [];

  const grant = (achId: string) => {
    if (awarded.has(achId)) return;
    const def = ACHIEVEMENT_CATALOG.find((a) => a.id === achId);
    if (!def) return;
    awarded.add(achId);
    unlockedBadges.add(achId);
    points += def.points;
    stars += def.stars;
    newlyUnlocked.push(def.title);
    newLogs.unshift({
      id: uid('rew'),
      title: `Unlocked: ${def.title}`,
      pointsDelta: def.points,
      starsDelta: def.stars,
      timestamp: new Date().toISOString(),
      type: 'earned',
    });
  };

  // 1. Habits
  const totalHabitCompletions = state.habits.reduce((acc, h) => acc + h.completedDates.length, 0);
  if (totalHabitCompletions >= 1) grant('ach_first_habit');

  let maxStreak = 0;
  for (const h of state.habits) {
    const { best } = computeHabitStreak(h.completedDates, h.scheduleType, h.daysOfWeek);
    if (best > maxStreak) maxStreak = best;
  }
  if (maxStreak >= 7) grant('ach_habit_streak_7');
  if (maxStreak >= 30) grant('ach_habit_streak_30');

  // 2. Fitness
  if (state.stepEntries.some((s) => s.steps >= 8000)) grant('ach_first_8k_steps');
  if (state.waterEntries.some((w) => w.amountMl >= state.healthSettings.waterTargetMl)) {
    grant('ach_water_goal');
  }

  // 3. Study
  if (state.studyTasks.some((t) => t.completed)) grant('ach_first_study_task');
  const totalStudyMinutes = state.studySessions.reduce((acc, s) => acc + s.minutes, 0);
  if (totalStudyMinutes >= 600) grant('ach_study_10_hours');

  // 4. Focus
  const focusCount = state.pomodoroSessions.filter((p) => p.mode === 'focus').length;
  if (focusCount >= 10) grant('ach_focus_10');

  // 5. Goals
  if (state.lifeGoals.some((g) => g.completed)) grant('ach_first_goal');

  // 6. Dreams
  if (state.dreamBook.dreams.length >= 1) grant('ach_dream_created');
  const achievedDreamsCount = state.dreamBook.dreams.filter((d) => d.status === 'Achieved').length;
  if (achievedDreamsCount >= 1) grant('ach_first_dream_achieved');
  if (achievedDreamsCount >= 5) grant('ach_5_dreams_achieved');

  // 7. Personal growth & monthly activity
  const journalCount =
    state.diaryEntries.length + state.gratitudeEntries.length + state.reflectionNotes.length;
  if (journalCount >= 3) grant('ach_journal_reflector');

  const activeDates = new Set<string>();
  state.habits.forEach((h) => h.completedDates.forEach((d) => activeDates.add(d)));
  state.stepEntries.forEach((s) => activeDates.add(s.date));
  state.studySessions.forEach((s) => activeDates.add(s.date));
  state.pomodoroSessions.forEach((p) => activeDates.add(p.date));
  state.moodEntries.forEach((m) => activeDates.add(m.date));
  if (activeDates.size >= 15) grant('ach_monthly_champion');

  if (newlyUnlocked.length === 0) {
    return { nextAchievements: state.achievements, newlyUnlocked: [] };
  }

  return {
    nextAchievements: {
      ...state.achievements,
      points,
      stars,
      unlockedBadgeIds: [...unlockedBadges],
      awardedMilestoneIds: [...awarded],
      rewardHistory: [...newLogs, ...state.achievements.rewardHistory].slice(0, 100),
    },
    newlyUnlocked,
  };
}
