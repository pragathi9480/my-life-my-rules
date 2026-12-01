import React, { useState } from 'react';
import { ArrowRight, ShieldCheck, Sparkles, Sun, Moon, Sunset } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';
import { THEME_META } from '../utils/theme';

export const WelcomeScreen: React.FC = () => {
  const { state, updateState, activeTheme } = useApp();
  const [name, setName] = useState(
    state.profile.displayName === 'Dreamer' ? '' : state.profile.displayName
  );
  const [quote, setQuote] = useState(state.profile.personalQuote);

  const handleEnter = (e: React.FormEvent) => {
    e.preventDefault();
    updateState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        displayName: name.trim() || 'Dreamer',
        personalQuote: quote.trim() || 'Own your day. Shape your future.',
        hasEnteredSpace: true,
      },
    }));
  };

  const ThemeIcon = activeTheme === 'morning' ? Sun : activeTheme === 'evening' ? Sunset : Moon;

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-8 relative z-10">
      <div className="max-w-xl w-full glass-card rounded-3xl p-7 sm:p-10 relative overflow-hidden">
        <div className="flex items-center justify-between gap-4 mb-8">
          <BrandLogo size="lg" />
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-white/15 bg-white/5">
            <ThemeIcon className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
            {THEME_META[activeTheme].badgeText}
          </span>
        </div>

        <div className="space-y-3 mb-7">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full bg-white/5 border border-white/10" style={{ color: 'var(--accent-primary)' }}>
            <Sparkles className="w-3.5 h-3.5" />
            Personal Life Sanctuary
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
            Welcome to <span className="bg-clip-text text-transparent" style={{ backgroundImage: 'var(--accent-gradient)' }}>MY LIFE, MY RULES</span>
          </h1>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Organize your daily habits, studies, career, health, finances, focus sessions, life goals, and your interactive <strong className="font-semibold text-white">Dream Book</strong> in one private space.
          </p>
        </div>

        <form onSubmit={handleEnter} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Your Display Name (shown on dashboard & Dream Book cover)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Pragathi"
              maxLength={40}
              className="input-field w-full text-sm sm:text-base"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Personal Motto / Tagline
            </label>
            <input
              type="text"
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              placeholder="Own your day. Shape your future."
              maxLength={120}
              className="input-field w-full text-sm"
            />
          </div>

          <button
            type="submit"
            className="accent-btn w-full py-3.5 px-6 rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            Enter My Personal Space
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-white/10 flex items-start gap-2.5 text-xs" style={{ color: 'var(--text-muted)' }}>
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
          <span>
            <strong className="text-emerald-300 font-semibold">100% Private Local Mode:</strong> Works immediately with no login or cloud account required. Your entries and Dream Book images stay stored locally in this browser.
          </span>
        </div>
      </div>
    </div>
  );
};
