import { ActiveTheme, ThemePreference } from '../types';

export function resolveActiveTheme(pref: ThemePreference, date = new Date()): ActiveTheme {
  if (pref !== 'auto') return pref;
  const hour = date.getHours();
  // Morning: 6:00 AM to 11:59 AM
  if (hour >= 6 && hour < 12) return 'morning';
  // Evening: 12:00 PM to 6:59 PM
  if (hour >= 12 && hour < 19) return 'evening';
  // Night: 7:00 PM to 5:59 AM
  return 'night';
}

export interface ThemeMeta {
  id: ActiveTheme;
  label: string;
  timeWindow: string;
  description: string;
  greetings: string[];
  accentPrimary: string;
  accentSecondary: string;
  badgeText: string;
}

export const THEME_META: Record<ActiveTheme, ThemeMeta> = {
  morning: {
    id: 'morning',
    label: 'Morning Glow',
    timeWindow: '6:00 AM – 11:59 AM',
    description: 'Fresh navy skies with sunrise gold & warm amber accents.',
    greetings: [
      'Good morning! A fresh day, a fresh start.',
      'Small steps today, big achievements tomorrow.',
      'Rise with clarity. Own your morning.',
    ],
    accentPrimary: '#f59e0b',
    accentSecondary: '#fb923c',
    badgeText: 'Sunrise Mode',
  },
  evening: {
    id: 'evening',
    label: 'Evening Horizon',
    timeWindow: '12:00 PM – 6:59 PM',
    description: 'Deep navy atmosphere with muted violet & sunset coral.',
    greetings: [
      'Good afternoon! Keep making progress.',
      "You're getting closer to your goals.",
      'Stay steady — every focused hour compounds.',
    ],
    accentPrimary: '#a855f7',
    accentSecondary: '#f97316',
    badgeText: 'Golden Dusk Mode',
  },
  night: {
    id: 'night',
    label: 'Midnight Sanctuary',
    timeWindow: '7:00 PM – 5:59 AM',
    description: 'Midnight indigo with luminous violet & calm starlight.',
    greetings: [
      'Good evening! Take a moment for yourself.',
      'Rest, reflect, and prepare for tomorrow.',
      'Quiet hours for deep thoughts and peaceful dreams.',
    ],
    accentPrimary: '#8b5cf6',
    accentSecondary: '#6366f1',
    badgeText: 'Starlight Mode',
  },
};

export function getGreetingForTheme(theme: ActiveTheme, name: string): string {
  const list = THEME_META[theme].greetings;
  const daySeed = new Date().getDate();
  const base = list[daySeed % list.length];
  if (!name.trim()) return base;
  const firstComma = base.indexOf('!');
  if (firstComma !== -1) {
    return `${base.slice(0, firstComma)}, ${name.trim()}${base.slice(firstComma)}`;
  }
  return `${base} (${name.trim()})`;
}

export const MOTIVATIONAL_QUOTES = [
  'Discipline is choosing between what you want now and what you want most.',
  'You do not rise to the level of your goals; you fall to the level of your systems.',
  'Create the life you cannot wait to wake up to.',
  'Consistency turns quiet daily effort into unmistakable transformation.',
  'Everything you dream of is waiting on the other side of steady action.',
  'Protect your peace, honor your promises to yourself, and keep growing.',
  'One focused hour today is worth ten distracted hours tomorrow.',
  'Be proud of how far you have come, and excited for how far you can go.',
];
