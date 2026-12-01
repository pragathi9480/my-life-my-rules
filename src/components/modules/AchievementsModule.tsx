import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  CheckCircle2,
  Crown,
  Gift,
  History,
  Lock,
  ShoppingBag,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ACHIEVEMENT_CATALOG, REWARDS_SHOP_CATALOG, ShopRewardItem } from '../../data/defaults';
import { formatShortDate, uid } from '../../utils/date';

export const AchievementsModule: React.FC = () => {
  const { state, updateState, pushToast } = useApp();
  const [tab, setTab] = useState<'achievements' | 'shop' | 'history'>('achievements');
  const [catFilter, setCatFilter] = useState<string>('All');

  const awardedSet = new Set(state.achievements.awardedMilestoneIds);
  const unlockedRewardsSet = new Set(state.achievements.unlockedRewardIds);

  const categories = ['All', 'Habit', 'Study', 'Fitness', 'Goal', 'Focus', 'Dream', 'Personal Growth'];
  const visibleAchievements = ACHIEVEMENT_CATALOG.filter(
    (a) => catFilter === 'All' || a.category === catFilter
  );

  const unlockReward = (item: ShopRewardItem) => {
    if (unlockedRewardsSet.has(item.id)) return;
    if (state.achievements.points < item.cost) {
      pushToast(
        'Not enough points yet',
        `You need ${item.cost - state.achievements.points} more points to unlock ${item.name}.`,
        'warning'
      );
      return;
    }

    updateState((prev) => {
      if (prev.achievements.unlockedRewardIds.includes(item.id)) return prev;
      if (prev.achievements.points < item.cost) return prev;
      return {
        ...prev,
        achievements: {
          ...prev.achievements,
          points: prev.achievements.points - item.cost,
          unlockedRewardIds: [...prev.achievements.unlockedRewardIds, item.id],
          rewardHistory: [
            {
              id: uid('shop'),
              title: `Unlocked Reward: ${item.name}`,
              pointsDelta: -item.cost,
              timestamp: new Date().toISOString(),
              type: 'spent' as const,
            },
            ...prev.achievements.rewardHistory,
          ].slice(0, 100),
        },
      };
    });

    confetti({ particleCount: 55, spread: 55, origin: { y: 0.7 } });
    pushToast(`Unlocked: ${item.name}!`, 'Now available inside My Dream Book & Profile.', 'achievement');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Achievements &amp; Rewards</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Earn stars and points for genuine milestones, then unlock custom Dream Book themes &amp; stickers.
          </p>
        </div>

        <div className="flex gap-1.5 glass-card p-1 rounded-2xl self-start">
          {(
            [
              { id: 'achievements', label: 'Badges', icon: Trophy },
              { id: 'shop', label: 'Rewards Shop', icon: ShoppingBag },
              { id: 'history', label: 'History', icon: History },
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

      {/* Points & Stars Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-300">
            <Crown className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
              Available Points
            </div>
            <div className="text-2xl font-extrabold">{state.achievements.points} pts</div>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-purple-500/20 text-purple-300">
            <Star className="w-6 h-6 fill-purple-300" />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
              Stars Earned
            </div>
            <div className="text-2xl font-extrabold">{state.achievements.stars} ★</div>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-300">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
              Milestones Unlocked
            </div>
            <div className="text-2xl font-extrabold">
              {awardedSet.size} / {ACHIEVEMENT_CATALOG.length}
            </div>
          </div>
        </div>
      </div>

      {tab === 'achievements' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCatFilter(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                  catFilter === cat ? 'accent-btn' : 'bg-white/8 hover:bg-white/15 text-[var(--text-secondary)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleAchievements.map((ach) => {
              const unlocked = awardedSet.has(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`glass-card rounded-2xl p-5 space-y-3 border transition ${
                    unlocked ? 'border-amber-400/40 bg-amber-500/10' : 'opacity-75'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-white/10">
                      {ach.category}
                    </span>
                    {unlocked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300">
                        <CheckCircle2 className="w-4 h-4" /> Unlocked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <Lock className="w-3.5 h-3.5" /> Locked
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-base">{ach.title}</h3>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                      {ach.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-bold text-amber-300 pt-1">
                    <span>+{ach.points} pts</span>
                    <span>•</span>
                    <span>+{ach.stars} ★</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'shop' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-400/25 text-xs flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
            <Gift className="w-4 h-4 text-indigo-300 shrink-0" />
            <span>
              Spend your earned points to unlock new Dream Book paper themes, gilded &amp; starry Polaroid frames, Celestial stickers, cover styles, and profile badges.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {REWARDS_SHOP_CATALOG.map((item) => {
              const unlocked = unlockedRewardsSet.has(item.id);
              const canAfford = state.achievements.points >= item.cost;
              return (
                <div
                  key={item.id}
                  className={`glass-card rounded-2xl p-5 flex flex-col justify-between space-y-4 ${
                    unlocked ? 'border-emerald-400/35' : ''
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full bg-white/10">
                        {item.type}
                      </span>
                      <span
                        className="w-5 h-5 rounded-full border border-white/25"
                        style={{ backgroundColor: item.previewColor || '#8b5cf6' }}
                      />
                    </div>
                    <h3 className="font-bold text-base">{item.name}</h3>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {item.description}
                    </p>
                  </div>

                  {unlocked ? (
                    <div className="py-2 px-3 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 text-xs font-bold text-center">
                      ✓ Unlocked &amp; Ready to Use
                    </div>
                  ) : (
                    <button
                      onClick={() => unlockReward(item)}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                        canAfford
                          ? 'accent-btn'
                          : 'bg-white/10 text-[var(--text-muted)] hover:bg-white/15'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Unlock for {item.cost} pts
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <h3 className="font-bold text-base">Reward Points History</h3>
          {state.achievements.rewardHistory.length === 0 ? (
            <p className="text-xs p-4 rounded-xl bg-white/5" style={{ color: 'var(--text-muted)' }}>
              No reward events yet. Complete a habit, goal, step target, or dream milestone to earn your first points!
            </p>
          ) : (
            <div className="space-y-2">
              {state.achievements.rewardHistory.map((log) => (
                <div key={log.id} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold">{log.title}</div>
                    <div style={{ color: 'var(--text-muted)' }}>
                      {formatShortDate(log.timestamp.slice(0, 10))}
                    </div>
                  </div>
                  <span className={`font-extrabold ${log.pointsDelta >= 0 ? 'text-emerald-300' : 'text-amber-300'}`}>
                    {log.pointsDelta >= 0 ? `+${log.pointsDelta}` : log.pointsDelta} pts
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
