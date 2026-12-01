import React, { useState } from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  GraduationCap,
  HeartPulse,
  Wallet,
  Sparkles,
  CalendarDays,
  Timer,
  Target,
  BookHeart,
  Trophy,
  BarChart3,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Sun,
  Sunset,
  Moon,
  Clock,
  Star,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NavSection, ThemePreference } from '../types';
import { BrandLogo } from './BrandLogo';
import { IDBImage } from './IDBImage';
import { THEME_META } from '../utils/theme';

export const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'habits', label: 'Habits', icon: CheckSquare },
  { id: 'study', label: 'Study & Career', icon: GraduationCap },
  { id: 'health', label: 'Health & Fitness', icon: HeartPulse },
  { id: 'finance', label: 'Finance', icon: Wallet },
  { id: 'mind', label: 'Mind & Self-Care', icon: Sparkles },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'pomodoro', label: 'Pomodoro', icon: Timer },
  { id: 'goals', label: 'Life Goals', icon: Target },
  { id: 'dreambook', label: 'My Dream Book', icon: BookHeart },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    activeTheme,
    setThemePreference,
    activeSection,
    setActiveSection,
    pomodoro,
    storageError,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const ActiveThemeIcon = activeTheme === 'morning' ? Sun : activeTheme === 'evening' ? Sunset : Moon;
  const activeNav = NAV_ITEMS.find((n) => n.id === activeSection) ?? NAV_ITEMS[0];

  const handleSelectNav = (id: NavSection) => {
    setActiveSection(id);
    setMobileDrawerOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row relative z-10">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col sticky top-0 h-screen glass-strong border-r border-white/10 transition-all duration-300 z-30 shrink-0 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="p-4 flex items-center justify-between border-b border-white/10">
          <BrandLogo compact={collapsed} size="sm" />
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            const isDreamBook = item.id === 'dreambook';
            return (
              <button
                key={item.id}
                onClick={() => handleSelectNav(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? 'text-white shadow-lg'
                    : 'hover:bg-white/8 text-[var(--text-secondary)] hover:text-white'
                } ${collapsed ? 'justify-center' : ''}`}
                style={
                  active
                    ? {
                        background: isDreamBook
                          ? 'linear-gradient(135deg, #c084fc 0%, #f472b6 100%)'
                          : 'var(--accent-gradient)',
                        boxShadow: '0 6px 18px -4px var(--accent-glow)',
                      }
                    : undefined
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* User Profile Footer */}
        <div className="p-3 border-t border-white/10">
          <button
            onClick={() => handleSelectNav('settings')}
            className={`w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/8 transition cursor-pointer ${
              collapsed ? 'justify-center' : ''
            }`}
          >
            <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-sm font-bold text-white border border-white/20">
              {state.profile.avatarImageId ? (
                <IDBImage
                  imageId={state.profile.avatarImageId}
                  alt={state.profile.displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                state.profile.displayName.slice(0, 1).toUpperCase()
              )}
            </div>
            {!collapsed && (
              <div className="min-w-0 text-left flex-1">
                <div className="text-xs font-bold truncate">{state.profile.displayName}</div>
                <div className="flex items-center gap-1 text-[11px] text-amber-300">
                  <Star className="w-3 h-3 fill-amber-300" />
                  <span>{state.achievements.points} pts</span>
                </div>
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-6">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 glass-strong border-b border-white/10 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="md:hidden p-2 rounded-xl bg-white/8 hover:bg-white/15 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="md:hidden">
              <BrandLogo size="sm" compact />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold tracking-tight truncate">
                {activeNav.label}
              </h2>
              <p className="hidden sm:block text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                MY LIFE, MY RULES • Own your day. Shape your future.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Persistent Pomodoro Pill when active */}
            {(pomodoro.isRunning || activeSection === 'pomodoro') && (
              <button
                onClick={() => handleSelectNav('pomodoro')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border border-white/15 bg-white/10 hover:bg-white/15 transition cursor-pointer"
              >
                <Timer className={`w-3.5 h-3.5 ${pomodoro.isRunning ? 'animate-pulse text-emerald-400' : ''}`} />
                <span>{formatTimer(pomodoro.secondsLeft)}</span>
              </button>
            )}

            {/* Quick Points Badge */}
            <button
              onClick={() => handleSelectNav('achievements')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-500/15 border border-amber-400/30 text-amber-200 hover:bg-amber-500/25 transition cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-300" />
              <span>{state.achievements.points} pts</span>
            </button>

            {/* Theme Quick Switcher */}
            <div className="relative">
              <button
                onClick={() => setThemeMenuOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-white/15 bg-white/8 hover:bg-white/15 transition cursor-pointer"
                title="Switch theme mode"
              >
                <ActiveThemeIcon className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
                <span className="hidden sm:inline">
                  {state.themePreference === 'auto' ? `Auto (${THEME_META[activeTheme].label.split(' ')[0]})` : THEME_META[activeTheme].label}
                </span>
              </button>

              {themeMenuOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setThemeMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 glass-strong rounded-2xl p-2 shadow-2xl border border-white/15 z-40 space-y-1">
                    <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                      Appearance Theme
                    </div>
                    {(
                      [
                        { id: 'auto', label: 'Automatic (Time-Based)', icon: Clock },
                        { id: 'morning', label: 'Morning (6AM–12PM)', icon: Sun },
                        { id: 'evening', label: 'Evening (12PM–7PM)', icon: Sunset },
                        { id: 'night', label: 'Night (7PM–6AM)', icon: Moon },
                      ] as { id: ThemePreference; label: string; icon: React.ComponentType<{ className?: string }> }[]
                    ).map((opt) => {
                      const OptIcon = opt.icon;
                      const selected = state.themePreference === opt.id;
                      return (
                        <button
                          key={opt.id}
                          onClick={() => {
                            setThemePreference(opt.id);
                            setThemeMenuOpen(false);
                          }}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                            selected ? 'bg-white/15 text-white' : 'hover:bg-white/8 text-[var(--text-secondary)]'
                          }`}
                        >
                          <OptIcon className="w-3.5 h-3.5" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {storageError && (
          <div className="mx-4 sm:mx-6 mt-4 p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-xs text-rose-200">
            Storage warning: {storageError}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 glass-strong border-t border-white/15 px-2 py-1.5 flex items-center justify-around">
        {[
          { id: 'dashboard' as NavSection, label: 'Home', icon: LayoutDashboard },
          { id: 'habits' as NavSection, label: 'Habits', icon: CheckSquare },
          { id: 'health' as NavSection, label: 'Health', icon: HeartPulse },
          { id: 'dreambook' as NavSection, label: 'Dreams', icon: BookHeart },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelectNav(item.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold transition cursor-pointer ${
                active ? 'text-white' : 'text-[var(--text-muted)]'
              }`}
              style={active ? { color: 'var(--accent-primary)' } : undefined}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
        <button
          onClick={() => setMobileDrawerOpen(true)}
          className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold text-[var(--text-muted)] cursor-pointer"
        >
          <Menu className="w-5 h-5" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full glass-strong border-r border-white/15 flex flex-col z-10">
            <div className="p-4 flex items-center justify-between border-b border-white/10">
              <BrandLogo size="sm" />
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                      active ? 'text-white shadow-md' : 'hover:bg-white/8 text-[var(--text-secondary)]'
                    }`}
                    style={active ? { background: 'var(--accent-gradient)' } : undefined}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
