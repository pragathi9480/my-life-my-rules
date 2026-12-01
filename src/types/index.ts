export type ThemePreference = 'auto' | 'morning' | 'evening' | 'night';
export type ActiveTheme = 'morning' | 'evening' | 'night';

export type NavSection =
  | 'dashboard'
  | 'habits'
  | 'study'
  | 'health'
  | 'finance'
  | 'mind'
  | 'calendar'
  | 'pomodoro'
  | 'goals'
  | 'dreambook'
  | 'achievements'
  | 'analytics'
  | 'settings';

export interface UserProfile {
  displayName: string;
  personalQuote: string;
  avatarImageId?: string;
  currencySymbol: string;
  weightUnit: 'kg' | 'lbs';
  hasEnteredSpace: boolean;
  notificationsEnabled: boolean;
  reminderLeadMinutes: number;
}

export interface Habit {
  id: string;
  title: string;
  description?: string;
  category: string;
  scheduleType: 'daily' | 'selected';
  daysOfWeek: number[]; // 0 = Sun .. 6 = Sat
  completedDates: string[]; // YYYY-MM-DD
  color: string;
  createdAt: string;
}

export type StudyCategory =
  | 'Education'
  | 'Programming'
  | 'AI/ML'
  | 'Projects'
  | 'Internships'
  | 'Career Preparation';

export interface StudySubject {
  id: string;
  name: string;
  category: StudyCategory;
  color: string;
  chapters: { id: string; title: string; completed: boolean }[];
}

export interface StudyTask {
  id: string;
  subjectId?: string;
  title: string;
  category: StudyCategory;
  deadline: string; // YYYY-MM-DD
  scheduledDay?: string; // Mon..Sun or YYYY-MM-DD
  estimatedMinutes: number;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface StudySession {
  id: string;
  subjectId?: string;
  subjectName: string;
  category: StudyCategory;
  minutes: number;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface AcademicEvent {
  id: string;
  title: string;
  type: 'assignment' | 'exam';
  subject: string;
  deadline: string; // YYYY-MM-DD
  time?: string;
  completed: boolean;
  notes?: string;
}

export interface CareerGoal {
  id: string;
  title: string;
  category: StudyCategory;
  targetDate: string;
  status: 'Planning' | 'In Progress' | 'Achieved';
  notes?: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: StudyCategory;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  progress: number; // 0-100
}

export interface LearningResource {
  id: string;
  title: string;
  url?: string;
  type: 'Course' | 'Certification' | 'Article' | 'Book' | 'Video';
  category: StudyCategory;
  status: 'To Start' | 'In Progress' | 'Completed';
  notes?: string;
}

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  type: 'Internship' | 'Full-time' | 'Part-time' | 'Freelance';
  status: 'Wishlist' | 'Applied' | 'Interviewing' | 'Offer' | 'Rejected';
  appliedDate: string;
  url?: string;
  notes?: string;
}

export interface StepEntry {
  date: string; // YYYY-MM-DD
  steps: number;
  source: 'manual' | 'health_platform';
  updatedAt: string;
}

export interface WaterEntry {
  date: string; // YYYY-MM-DD
  amountMl: number;
  updatedAt: string;
}

export interface WorkoutEntry {
  id: string;
  date: string; // YYYY-MM-DD
  type: string;
  durationMinutes: number;
  intensity: 'Light' | 'Moderate' | 'Intense';
  notes?: string;
}

export interface WeightEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weight: number;
  notes?: string;
}

export interface HealthSettings {
  stepTarget: number;
  waterTargetMl: number;
  targetWeight?: number;
}

export interface FinanceTransaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export interface FinanceBudget {
  monthlyOverallBudget: number;
  categoryBudgets: Record<string, number>;
  savingsTarget: number;
}

export type MoodLevel = 'Radiant' | 'Calm' | 'Focused' | 'Tired' | 'Stressed' | 'Low';

export interface MoodEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mood: MoodLevel;
  score: number; // 1-5
  tags: string[];
  note?: string;
  createdAt: string;
}

export interface GratitudeEntry {
  id: string;
  date: string;
  items: string[];
  createdAt: string;
}

export interface DiaryEntry {
  id: string;
  date: string;
  title: string;
  content: string;
  mood?: MoodLevel;
  updatedAt: string;
}

export interface AffirmationItem {
  id: string;
  text: string;
  isCustom: boolean;
}

export interface SelfCareTask {
  id: string;
  title: string;
  completedDates: string[];
}

export interface ReflectionNote {
  id: string;
  date: string;
  prompt: string;
  response: string;
}

export type CalendarEventType =
  | 'personal'
  | 'college'
  | 'assignment'
  | 'exam'
  | 'birthday'
  | 'reminder';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string;
  type: CalendarEventType;
  description?: string;
  reminderEnabled: boolean;
  completed: boolean;
}

export interface PomodoroSession {
  id: string;
  mode: 'focus' | 'shortBreak' | 'longBreak';
  durationMinutes: number;
  subject?: string;
  completedAt: string; // ISO
  date: string; // YYYY-MM-DD
}

export interface PomodoroSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
}

export type GoalCategory =
  | 'Education'
  | 'Career'
  | 'Fitness'
  | 'Finance'
  | 'Travel'
  | 'Personal Growth'
  | 'Lifestyle'
  | 'Other';

export type GoalType = 'Daily' | 'Monthly' | '6-Month' | 'Yearly' | 'Long-Term';

export interface GoalMilestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface LifeGoal {
  id: string;
  title: string;
  description: string;
  category: GoalCategory;
  type: GoalType;
  startDate: string;
  targetDate: string;
  priority: 'Low' | 'Medium' | 'High';
  progress: number; // 0-100
  milestones: GoalMilestone[];
  imageId?: string;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export type DreamStatus = 'Dreaming' | 'In Progress' | 'Achieved';

export type PaperThemeId =
  | 'cream-linen'
  | 'lavender-mist'
  | 'dusty-rose'
  | 'starlight-vellum'
  | 'sage-botanical'
  | 'golden-parchment';

export type CoverStyleId =
  | 'lavender-dream'
  | 'midnight-celestial'
  | 'rose-heirloom'
  | 'ivory-gold';

export type FrameStyleId =
  | 'polaroid-classic'
  | 'gold-gilded'
  | 'lavender-tape'
  | 'vintage-deckle'
  | 'starry-polaroid';

export type PageLayoutId = 'polaroid-grid' | 'editorial-spread' | 'freeform-collage';

export interface StickerPlacement {
  id: string;
  stickerKey: string;
  x: number; // % 5-90
  y: number; // % 5-90
  scale: number;
  rotation: number;
}

export interface DreamPage {
  id: string;
  title: string;
  category: string;
  paperTheme: PaperThemeId;
  layout: PageLayoutId;
  stickers: StickerPlacement[];
  order: number;
  subtitle?: string;
}

export interface DreamCard {
  id: string;
  pageId: string;
  title: string;
  description: string;
  notes?: string;
  quote?: string;
  targetDate?: string;
  location?: string;
  status: DreamStatus;
  achievedDate?: string;
  imageId?: string;
  frameStyle: FrameStyleId;
  washiColor: 'lavender' | 'rose' | 'gold' | 'mint' | 'sky';
  caption?: string;
  label?: string;
  size: 'sm' | 'md' | 'lg';
  posX: number; // % for freeform
  posY: number; // % for freeform
  rotation: number; // degrees -6 to 6
  createdAt: string;
}

export interface DreamBookState {
  coverStyle: CoverStyleId;
  pages: DreamPage[];
  dreams: DreamCard[];
  customCategories: string[];
}

export interface RewardLogEntry {
  id: string;
  title: string;
  pointsDelta: number; // positive earned, negative spent
  starsDelta?: number;
  timestamp: string;
  type: 'earned' | 'spent';
}

export interface AchievementsState {
  points: number;
  stars: number;
  unlockedBadgeIds: string[];
  awardedMilestoneIds: string[];
  unlockedRewardIds: string[];
  rewardHistory: RewardLogEntry[];
}

export type DashboardWidgetId =
  | 'schedule'
  | 'tasks'
  | 'habits'
  | 'steps'
  | 'water'
  | 'study'
  | 'reminders'
  | 'goals'
  | 'pomodoro'
  | 'productivity';

export interface DashboardConfig {
  visibleWidgets: DashboardWidgetId[];
}

export interface AppState {
  version: number;
  profile: UserProfile;
  themePreference: ThemePreference;
  dashboardConfig: DashboardConfig;
  habits: Habit[];
  studySubjects: StudySubject[];
  studyTasks: StudyTask[];
  studySessions: StudySession[];
  academicEvents: AcademicEvent[];
  careerGoals: CareerGoal[];
  skills: SkillItem[];
  learningResources: LearningResource[];
  jobApplications: JobApplication[];
  stepEntries: StepEntry[];
  waterEntries: WaterEntry[];
  workoutEntries: WorkoutEntry[];
  weightEntries: WeightEntry[];
  healthSettings: HealthSettings;
  transactions: FinanceTransaction[];
  financeBudget: FinanceBudget;
  customFinanceCategories: string[];
  moodEntries: MoodEntry[];
  gratitudeEntries: GratitudeEntry[];
  diaryEntries: DiaryEntry[];
  affirmations: AffirmationItem[];
  selfCareTasks: SelfCareTask[];
  reflectionNotes: ReflectionNote[];
  calendarEvents: CalendarEvent[];
  pomodoroSessions: PomodoroSession[];
  pomodoroSettings: PomodoroSettings;
  lifeGoals: LifeGoal[];
  dreamBook: DreamBookState;
  achievements: AchievementsState;
}
