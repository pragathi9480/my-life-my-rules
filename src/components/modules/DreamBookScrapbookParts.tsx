import React from 'react';
import { CoverStyleId, FrameStyleId, PaperThemeId } from '../../types';

export const PAPER_THEMES: Record<
  PaperThemeId,
  {
    name: string;
    bg: string;
    border: string;
    text: string;
    muted: string;
    pattern: string;
  }
> = {
  'cream-linen': {
    name: 'Warm Cream Linen',
    bg: 'linear-gradient(135deg, #fdf8f0 0%, #f6ecdc 100%)',
    border: '#e7d7bf',
    text: '#43342c',
    muted: '#8b7362',
    pattern: 'radial-gradient(rgba(180,140,100,0.08) 1px, transparent 1px)',
  },
  'lavender-mist': {
    name: 'Soft Lavender Mist',
    bg: 'linear-gradient(135deg, #faf6ff 0%, #efe6fb 100%)',
    border: '#d9c5f2',
    text: '#392b4d',
    muted: '#7d6799',
    pattern: 'radial-gradient(rgba(139,92,246,0.08) 1px, transparent 1px)',
  },
  'dusty-rose': {
    name: 'Dusty Pink Parchment',
    bg: 'linear-gradient(135deg, #fff5f7 0%, #fae4ea 100%)',
    border: '#eec6d0',
    text: '#4a2c35',
    muted: '#946572',
    pattern: 'radial-gradient(rgba(219,39,119,0.07) 1px, transparent 1px)',
  },
  'starlight-vellum': {
    name: 'Starlight Vellum',
    bg: 'linear-gradient(135deg, #f5f3ff 0%, #e5defe 55%, #fdf4ff 100%)',
    border: '#c4b5fd',
    text: '#2e1f4d',
    muted: '#6d579c',
    pattern: 'radial-gradient(rgba(217,119,6,0.12) 1.2px, transparent 1.2px)',
  },
  'sage-botanical': {
    name: 'Sage Botanical',
    bg: 'linear-gradient(135deg, #f3faf6 0%, #e1f2e8 100%)',
    border: '#b7dec7',
    text: '#233d30',
    muted: '#5d8270',
    pattern: 'radial-gradient(rgba(16,185,129,0.08) 1px, transparent 1px)',
  },
  'golden-parchment': {
    name: 'Golden Heirloom',
    bg: 'linear-gradient(135deg, #fffbeb 0%, #fef0c7 100%)',
    border: '#ebd08b',
    text: '#473414',
    muted: '#8f7239',
    pattern: 'radial-gradient(rgba(217,119,6,0.09) 1px, transparent 1px)',
  },
};

export const COVER_STYLES: Record<
  CoverStyleId,
  { name: string; bg: string; spine: string; gold: string; text: string }
> = {
  'lavender-dream': {
    name: 'Soft Lavender & Gold',
    bg: 'linear-gradient(145deg, #e8dcf8 0%, #f5e6ea 48%, #f8efe2 100%)',
    spine: 'linear-gradient(90deg, #b89ad9 0%, #d8c3f0 60%, rgba(255,255,255,0.2) 100%)',
    gold: '#b8862d',
    text: '#3b294d',
  },
  'midnight-celestial': {
    name: 'Midnight Celestial Velvet',
    bg: 'linear-gradient(145deg, #1b1642 0%, #2b1f5c 55%, #161036 100%)',
    spine: 'linear-gradient(90deg, #0d0a24 0%, #241b52 70%, rgba(255,255,255,0.1) 100%)',
    gold: '#fbbf24',
    text: '#fef3c7',
  },
  'rose-heirloom': {
    name: 'Dusty Rose Heirloom',
    bg: 'linear-gradient(145deg, #f6d5df 0%, #edd1dc 50%, #f7eadf 100%)',
    spine: 'linear-gradient(90deg, #c98da1 0%, #e4b6c5 65%, rgba(255,255,255,0.2) 100%)',
    gold: '#a67628',
    text: '#4a2331',
  },
  'ivory-gold': {
    name: 'Cream & Gold Classic',
    bg: 'linear-gradient(145deg, #fbf4e6 0%, #f3e6cf 60%, #e8d5b7 100%)',
    spine: 'linear-gradient(90deg, #cbb38b 0%, #e5d2b0 70%, rgba(255,255,255,0.2) 100%)',
    gold: '#9c6d1c',
    text: '#3f2e16',
  },
};

export const FRAME_CLASSES: Record<FrameStyleId, string> = {
  'polaroid-classic': 'bg-white p-2.5 pb-7 shadow-md border border-stone-200 rounded-sm',
  'gold-gilded': 'bg-[#fffdf5] p-2.5 pb-7 shadow-lg border-2 border-amber-400 ring-1 ring-amber-200 rounded-sm',
  'lavender-tape': 'bg-[#fcfaff] p-2.5 pb-7 shadow-md border border-purple-200 rounded-md',
  'vintage-deckle': 'bg-[#faf3e5] p-3 pb-7 shadow-md border border-amber-900/20 rounded-xs',
  'starry-polaroid': 'bg-gradient-to-b from-[#f3e8ff] to-[#fff9fb] p-2.5 pb-7 shadow-lg border-2 border-purple-300 rounded-md',
};

export const WASHI_COLORS: Record<string, string> = {
  lavender: 'rgba(192, 132, 252, 0.55)',
  rose: 'rgba(244, 114, 182, 0.5)',
  gold: 'rgba(251, 191, 36, 0.5)',
  mint: 'rgba(110, 231, 183, 0.55)',
  sky: 'rgba(125, 211, 252, 0.55)',
};

export const ScrapbookStickerSVG: React.FC<{ stickerKey: string; className?: string }> = ({
  stickerKey,
  className = 'w-9 h-9',
}) => {
  switch (stickerKey) {
    case 'flower':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="17" r="9" fill="#f9a8d4" />
          <circle cx="46" cy="27" r="9" fill="#f472b6" />
          <circle cx="41" cy="44" r="9" fill="#f9a8d4" />
          <circle cx="23" cy="44" r="9" fill="#f472b6" />
          <circle cx="18" cy="27" r="9" fill="#fbcfe8" />
          <circle cx="32" cy="32" r="8" fill="#fbbf24" />
        </svg>
      );
    case 'butterfly':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M31 32 C18 10, 4 18, 12 33 C6 42, 16 54, 31 38 Z" fill="#c084fc" fillOpacity="0.9" />
          <path d="M33 32 C46 10, 60 18, 52 33 C58 42, 48 54, 33 38 Z" fill="#f472b6" fillOpacity="0.9" />
          <line x1="32" y1="20" x2="32" y2="48" stroke="#4c1d95" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path
            d="M32 6L39 23L58 24L43 36L48 55L32 45L16 55L21 36L6 24L25 23L32 6Z"
            fill="#fbbf24"
            stroke="#d97706"
            strokeWidth="2"
          />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path
            d="M32 54 C32 54 10 39 10 23 C10 15 16 10 23 10 C27.5 10 30.5 12.5 32 16 C33.5 12.5 36.5 10 41 10 C48 10 54 15 54 23 C54 39 32 54 32 54 Z"
            fill="#fb7185"
          />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="24" fill="#fef3c7" stroke="#b45309" strokeWidth="2.5" />
          <polygon points="32,14 38,32 32,29 26,32" fill="#e11d48" />
          <polygon points="32,50 38,32 32,35 26,32" fill="#64748b" />
        </svg>
      );
    case 'ribbon':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M12 20 C12 12, 28 18, 32 30 C36 18, 52 12, 52 20 C52 30, 38 34, 32 32 C26 34, 12 30, 12 20 Z" fill="#d8b4fe" stroke="#9333ea" strokeWidth="2" />
          <path d="M28 33 L18 52 L26 48 L32 35 L38 48 L46 52 L36 33" fill="#c084fc" />
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M40 12C26 14 16 26 16 40C16 48 20 54 26 57C39 56 50 45 50 31C50 22 46 16 40 12Z" fill="#fde68a" stroke="#d97706" strokeWidth="2" />
        </svg>
      );
    case 'shooting-star':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M10 46 L38 24" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
          <path d="M16 52 L42 30" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" />
          <path d="M44 10 L47 18 L55 21 L47 24 L44 32 L41 24 L33 21 L41 18 Z" fill="#fbbf24" />
        </svg>
      );
    case 'wax-seal':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="22" fill="#be185d" />
          <circle cx="32" cy="32" r="15" stroke="#fbcfe8" strokeWidth="1.5" strokeDasharray="3 2" />
          <path d="M32 22 L34.5 29.5 L42 32 L34.5 34.5 L32 42 L29.5 34.5 L22 32 L29.5 29.5 Z" fill="#fde68a" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 8 L36 26 L54 30 L36 34 L32 52 L28 34 L10 30 L28 26 Z" fill="#f59e0b" />
          <circle cx="48" cy="14" r="3" fill="#c084fc" />
        </svg>
      );
  }
};
