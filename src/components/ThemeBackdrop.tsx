import React from 'react';
import { ActiveTheme } from '../types';

export const ThemeBackdrop: React.FC<{ theme: ActiveTheme }> = ({ theme }) => {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {theme === 'morning' && (
        <>
          <div
            className="absolute -top-24 -right-20 w-96 h-96 rounded-full blur-3xl opacity-35 transition-all duration-1000"
            style={{ background: 'radial-gradient(circle, #fbbf24 0%, #f97316 55%, transparent 75%)' }}
          />
          <svg
            className="absolute top-6 right-8 w-44 h-44 opacity-20 animate-float-slow"
            viewBox="0 0 200 200"
            fill="none"
          >
            <circle cx="100" cy="100" r="42" fill="#fcd34d" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <line
                key={deg}
                x1="100"
                y1="26"
                x2="100"
                y2="44"
                stroke="#fde68a"
                strokeWidth="3"
                strokeLinecap="round"
                transform={`rotate(${deg} 100 100)`}
              />
            ))}
          </svg>
        </>
      )}

      {theme === 'evening' && (
        <>
          <div
            className="absolute top-12 right-12 w-[28rem] h-[28rem] rounded-full blur-3xl opacity-25 transition-all duration-1000"
            style={{ background: 'radial-gradient(circle, #f97316 0%, #a855f7 60%, transparent 78%)' }}
          />
          <svg
            className="absolute bottom-0 left-0 right-0 w-full h-44 opacity-15"
            viewBox="0 0 1440 200"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 140 Q360 70 720 130 T1440 110 L1440 200 L0 200 Z"
              fill="url(#eveWave)"
            />
            <defs>
              <linearGradient id="eveWave" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
                <stop stopColor="#f97316" stopOpacity="0.4" />
                <stop offset="0.5" stopColor="#a855f7" stopOpacity="0.5" />
                <stop offset="1" stopColor="#6366f1" stopOpacity="0.4" />
              </linearGradient>
            </defs>
          </svg>
        </>
      )}

      {theme === 'night' && (
        <>
          <div
            className="absolute -top-28 left-1/4 w-[30rem] h-[30rem] rounded-full blur-3xl opacity-20 transition-all duration-1000"
            style={{ background: 'radial-gradient(circle, #8b5cf6 0%, #4338ca 60%, transparent 80%)' }}
          />
          <svg
            className="hidden sm:block absolute top-8 right-12 w-32 h-32 opacity-25 animate-float-slow"
            viewBox="0 0 140 140"
            fill="none"
          >
            <path
              d="M88 22C63 26 44 48 44 74C44 103 68 126 97 126C106 126 115 123 122 119C106 117 92 103 92 86C92 67 107 52 126 52C116 34 103 24 88 22Z"
              fill="#c4b5fd"
            />
            <circle cx="30" cy="36" r="2.5" fill="#e9d5ff" className="animate-twinkle" />
            <circle cx="118" cy="30" r="2" fill="#e9d5ff" className="animate-twinkle" />
            <circle cx="24" cy="95" r="1.8" fill="#ddd6fe" className="animate-twinkle" />
          </svg>
          {/* Subtle starfield dots */}
          <div className="absolute top-[14%] left-[12%] w-1.5 h-1.5 rounded-full bg-indigo-200 opacity-35 animate-twinkle" />
          <div className="absolute top-[28%] left-[42%] w-1 h-1 rounded-full bg-purple-200 opacity-30 animate-twinkle" />
          <div className="absolute top-[18%] left-[74%] w-1.5 h-1.5 rounded-full bg-indigo-100 opacity-40 animate-twinkle" />
          <div className="absolute top-[62%] left-[18%] w-1 h-1 rounded-full bg-violet-200 opacity-25 animate-twinkle" />
          <div className="absolute top-[72%] left-[84%] w-1.5 h-1.5 rounded-full bg-indigo-200 opacity-30 animate-twinkle" />
        </>
      )}
    </div>
  );
};
