import React from 'react';
import { AppView, PlayerProgress } from '../types';
import { getAvatarById } from '../data/avatars';
import { getLevelInfo } from '../utils/storage';

interface HeaderProps {
  currentView: AppView;
  progress: PlayerProgress;
  onNavigate: (view: AppView) => void;
}

const NAV_ITEMS: { view: AppView; label: string }[] = [
  { view: 'map', label: 'แผนที่โลก' },
  { view: 'games', label: 'มินิเกม' },
  { view: 'review', label: 'ทบทวน' },
  { view: 'dashboard', label: 'แดชบอร์ด' },
];

export const Header: React.FC<HeaderProps> = ({ currentView, progress, onNavigate }) => {
  const avatar = getAvatarById(progress.profile?.avatarId);
  const levelInfo = getLevelInfo(progress.xp);
  const weakCount = progress.weakWordIds.length;

  return (
    <header className="sticky top-0 z-40 border-b border-sky-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('map')}
          className="font-display text-lg font-bold tracking-tight text-sky-700 whitespace-nowrap shrink-0 hover:text-sky-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500 sm:text-xl"
        >
          English Adventure World
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="เมนูหลัก">
          {NAV_ITEMS.map((item) => {
            const active =
              currentView === item.view || (item.view === 'map' && currentView === 'learn');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigate(item.view)}
                className={`relative py-1 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500 ${
                  active ? 'text-sky-700' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {item.view === 'review' && weakCount > 0 ? ` (${weakCount})` : ''}
                {active && (
                  <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-sky-500" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary profile action */}
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="btn-adventure flex items-center gap-2.5 rounded-full border-2 border-sky-200 bg-sky-50 py-1 pl-1 pr-3 text-left shrink-0 hover:border-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
          title="แก้ไขโปรไฟล์นักผจญภัย"
        >
          <img
            src={avatar.image}
            alt={avatar.name}
            referrerPolicy="no-referrer"
            className="h-8 w-8 rounded-full object-cover border border-white bg-sky-100"
          />
          <span className="text-sm font-bold text-slate-800 whitespace-nowrap max-w-[110px] truncate">
            {progress.profile?.nickname || 'ผู้เล่น'}
          </span>
          <span className="hidden sm:inline text-xs font-semibold text-sky-700 tabular-nums whitespace-nowrap">
            Lv.{levelInfo.level}
          </span>
        </button>
      </div>

      {/* Compact mobile nav bar */}
      <nav
        className="flex items-center justify-around border-t border-sky-100 bg-white px-2 py-1.5 md:hidden"
        aria-label="เมนูมือถือ"
      >
        {NAV_ITEMS.map((item) => {
          const active =
            currentView === item.view || (item.view === 'map' && currentView === 'learn');
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => onNavigate(item.view)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                active ? 'bg-sky-100 text-sky-800' : 'text-slate-600'
              }`}
            >
              {item.label}
              {item.view === 'review' && weakCount > 0 ? ` (${weakCount})` : ''}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
