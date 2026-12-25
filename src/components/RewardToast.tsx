import React, { useEffect } from 'react';
import { Award, Coins, Sparkles, Star } from 'lucide-react';
import { RewardEvent } from '../types';

interface RewardToastProps {
  reward: RewardEvent | null;
  onDismiss: () => void;
}

const CONFETTI_COLORS = ['#38bdf8', '#a78bfa', '#facc15', '#f472b6', '#34d399', '#fb923c'];

export const RewardToast: React.FC<RewardToastProps> = ({ reward, onDismiss }) => {
  useEffect(() => {
    if (!reward) return;
    const timer = window.setTimeout(onDismiss, reward.confetti ? 3400 : 2300);
    return () => window.clearTimeout(timer);
  }, [reward, onDismiss]);

  if (!reward) return null;

  return (
    <>
      {reward.confetti && (
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
          {Array.from({ length: 28 }).map((_, idx) => {
            const left = `${(idx * 3.6 + 2) % 96}%`;
            const delay = `${(idx % 7) * 0.08}s`;
            const color = CONFETTI_COLORS[idx % CONFETTI_COLORS.length];
            const size = idx % 3 === 0 ? 'w-3 h-3 rounded-full' : 'w-2.5 h-4 rounded-sm';
            return (
              <span
                key={`${reward.id}-c-${idx}`}
                className={`confetti-piece ${size}`}
                style={{ left, backgroundColor: color, animationDelay: delay }}
              />
            );
          })}
        </div>
      )}

      <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-pop-in" role="status" aria-live="polite">
        <button
          type="button"
          onClick={onDismiss}
          className="flex w-full items-center gap-3 rounded-2xl border-2 border-amber-300 bg-white px-4 py-3 text-left shadow-[0_6px_0_#f59e0b,0_16px_32px_-8px_rgba(15,23,42,0.2)]"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-orange-400 text-white">
            {reward.stars ? <Star className="h-6 w-6 fill-white" /> : reward.confetti ? <Award className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-base font-bold text-slate-900">{reward.title}</p>
            {reward.subtitle && (
              <p className="truncate text-xs text-slate-600">{reward.subtitle}</p>
            )}
            <div className="mt-1 flex items-center gap-3 text-xs font-bold tabular-nums">
              {reward.xp ? <span className="text-violet-600">+{reward.xp} XP</span> : null}
              {reward.coins ? (
                <span className="inline-flex items-center gap-1 text-amber-600">
                  <Coins className="h-3.5 w-3.5" />+{reward.coins}
                </span>
              ) : null}
              {reward.stars ? (
                <span className="inline-flex items-center gap-1 text-yellow-600">
                  <Star className="h-3.5 w-3.5 fill-yellow-400" />+{reward.stars} ดาว
                </span>
              ) : null}
            </div>
          </div>
        </button>
      </div>
    </>
  );
};
