import React from 'react';
import { VocabItem } from '../types';

interface VocabArtProps {
  item: Pick<VocabItem, 'word' | 'visualEmoji' | 'colorHex' | 'accentBg'>;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const VocabArt: React.FC<VocabArtProps> = ({ item, size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'h-20 w-20 rounded-2xl text-4xl',
    md: 'h-28 w-28 rounded-3xl text-5xl',
    lg: 'h-48 w-48 sm:h-56 sm:w-56 rounded-[2rem] text-8xl',
  }[size];

  const isRainbow = item.colorHex === 'rainbow';
  const hasColorHex = Boolean(item.colorHex);

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${item.accentBg} border-2 border-white shadow-[0_6px_0_rgba(15,23,42,0.06)] select-none ${sizeClasses} ${className}`}
      role="img"
      aria-label={item.word}
    >
      {/* Subtle decorative radial glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 58%)',
        }}
      />

      {hasColorHex ? (
        isRainbow ? (
          <svg
            viewBox="0 0 120 120"
            className="relative z-10 h-[72%] w-[72%] drop-shadow-md"
            aria-hidden="true"
          >
            <path d="M16 86 A44 44 0 0 1 104 86" fill="none" stroke="#ef4444" strokeWidth="10" strokeLinecap="round" />
            <path d="M26 86 A34 34 0 0 1 94 86" fill="none" stroke="#f97316" strokeWidth="9" strokeLinecap="round" />
            <path d="M35 86 A25 25 0 0 1 85 86" fill="none" stroke="#facc15" strokeWidth="8" strokeLinecap="round" />
            <path d="M44 86 A16 16 0 0 1 76 86" fill="none" stroke="#22c55e" strokeWidth="7" strokeLinecap="round" />
            <path d="M52 86 A8 8 0 0 1 68 86" fill="none" stroke="#3b82f6" strokeWidth="6" strokeLinecap="round" />
            <circle cx="24" cy="90" r="13" fill="#ffffff" />
            <circle cx="96" cy="90" r="13" fill="#ffffff" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 120 120"
            className="relative z-10 h-[68%] w-[68%] drop-shadow-md"
            aria-hidden="true"
          >
            <path
              d="M60 16 C82 16 102 36 100 60 C98 84 82 104 58 104 C35 104 18 88 18 64 C18 42 36 16 60 16 Z"
              fill={item.colorHex}
            />
            <ellipse cx="44" cy="40" rx="14" ry="8" transform="rotate(-28 44 40)" fill="rgba(255,255,255,0.42)" />
            <circle cx="48" cy="64" r="4.5" fill="#1e293b" opacity="0.82" />
            <circle cx="72" cy="64" r="4.5" fill="#1e293b" opacity="0.82" />
            <path
              d="M52 75 Q60 83 68 75"
              fill="none"
              stroke="#1e293b"
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.82"
            />
          </svg>
        )
      ) : (
        <span className="relative z-10 drop-shadow-sm leading-none">{item.visualEmoji}</span>
      )}
    </div>
  );
};
