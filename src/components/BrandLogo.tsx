import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, size = 'md' }) => {
  const iconDim = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';
  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`${iconDim} rounded-2xl flex items-center justify-center relative shrink-0 shadow-lg`}
        style={{
          background: 'var(--accent-gradient)',
          boxShadow: '0 8px 22px -6px var(--accent-glow)',
        }}
      >
        {/* Minimal Emblem: North Star + Ascending Wings for Growth, Freedom & Ambition */}
        <svg viewBox="0 0 40 40" className="w-6 h-6 text-white" fill="none">
          <path
            d="M20 5L23.2 15.8L34 19L23.2 22.2L20 33L16.8 22.2L6 19L16.8 15.8L20 5Z"
            fill="currentColor"
            fillOpacity="0.95"
          />
          <path
            d="M9 31C13 28.5 16.5 27.5 20 27.5C23.5 27.5 27 28.5 31 31"
            stroke="#fde68a"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="20" cy="19" r="2.2" fill="#fde68a" />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0">
          <div className="font-extrabold tracking-tight text-sm sm:text-base leading-tight truncate">
            MY LIFE, MY RULES
          </div>
          <div className="text-[11px] font-medium tracking-wide truncate" style={{ color: 'var(--text-muted)' }}>
            Own your day. Shape your future.
          </div>
        </div>
      )}
    </div>
  );
};
