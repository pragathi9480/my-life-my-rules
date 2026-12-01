import React from 'react';
import { Award, CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-2">
      {toasts.map((t) => {
        const Icon =
          t.kind === 'achievement'
            ? Award
            : t.kind === 'success'
            ? CheckCircle2
            : t.kind === 'warning'
            ? AlertCircle
            : Info;
        const badgeColor =
          t.kind === 'achievement'
            ? 'text-amber-300 bg-amber-500/20'
            : t.kind === 'success'
            ? 'text-emerald-300 bg-emerald-500/20'
            : t.kind === 'warning'
            ? 'text-rose-300 bg-rose-500/20'
            : 'text-indigo-300 bg-indigo-500/20';

        return (
          <div
            key={t.id}
            className="pointer-events-auto glass-strong rounded-2xl p-3.5 shadow-2xl border border-white/15 flex items-start gap-3 animate-page-next"
          >
            <div className={`p-2 rounded-xl shrink-0 ${badgeColor}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold leading-snug">{t.title}</div>
              {t.subtitle && (
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {t.subtitle}
                </div>
              )}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
