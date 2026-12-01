import assert from 'node:assert/strict';
import { resolveActiveTheme } from '../src/utils/theme';
import { computeHabitStreak, isHabitScheduledOnDate } from '../src/utils/date';
import { evaluateAchievements } from '../src/utils/rewards';
import { createInitialAppState } from '../src/data/defaults';
import { validateBackupPayload } from '../src/services/storageAdapter';

// 1. Time-based Theme Resolution
assert.equal(resolveActiveTheme('auto', new Date('2026-12-01T06:00:00')), 'morning');
assert.equal(resolveActiveTheme('auto', new Date('2026-12-01T11:59:00')), 'morning');
assert.equal(resolveActiveTheme('auto', new Date('2026-12-01T12:00:00')), 'evening');
assert.equal(resolveActiveTheme('auto', new Date('2026-12-01T18:59:00')), 'evening');
assert.equal(resolveActiveTheme('auto', new Date('2026-12-01T19:00:00')), 'night');
assert.equal(resolveActiveTheme('auto', new Date('2026-12-01T05:59:00')), 'night');
assert.equal(resolveActiveTheme('morning', new Date('2026-12-01T22:00:00')), 'morning');
assert.equal(resolveActiveTheme('evening', new Date('2026-12-01T08:00:00')), 'evening');
assert.equal(resolveActiveTheme('night', new Date('2026-12-01T10:00:00')), 'night');

// 2. Habit Schedule & Streak Calculation
assert.equal(isHabitScheduledOnDate('daily', [1], '2026-12-01'), true);
// 2026-12-01 is Tuesday (day index 2)
assert.equal(isHabitScheduledOnDate('selected', [2, 4], '2026-12-01'), true);
assert.equal(isHabitScheduledOnDate('selected', [1, 3], '2026-12-01'), false);

const streakRes = computeHabitStreak(
  ['2026-11-29', '2026-11-30', '2026-12-01'],
  'daily',
  [0, 1, 2, 3, 4, 5, 6],
  '2026-12-01'
);
assert.equal(streakRes.current, 3);
assert.equal(streakRes.best, 3);

// 3. Anti-exploit Achievement Idempotency
const state = createInitialAppState();
assert.equal(state.achievements.points, 0);
assert.equal(state.stepEntries.length, 0); // No fake steps pre-populated!

// Complete first habit
state.habits[0].completedDates.push('2026-12-01');
const eval1 = evaluateAchievements(state);
assert.ok(eval1.newlyUnlocked.includes('First Habit Completed'));
assert.equal(eval1.nextAchievements.points, 50);

// Re-evaluating or toggling off and back on must NOT duplicate points
state.achievements = eval1.nextAchievements;
const eval2 = evaluateAchievements(state);
assert.equal(eval2.newlyUnlocked.length, 0);
assert.equal(eval2.nextAchievements.points, 50);

// 4. Dream Book default 8 categories & Backup Validation
assert.equal(state.dreamBook.pages.length, 8);
assert.equal(
  validateBackupPayload({
    app: 'MY LIFE, MY RULES',
    backupVersion: 1,
    exportedAt: new Date().toISOString(),
    state,
    images: [],
  }),
  true
);
assert.equal(validateBackupPayload({ app: 'WRONG_APP', state: {} }), false);

console.log('ALL CORE DOMAIN TESTS PASSED!');
