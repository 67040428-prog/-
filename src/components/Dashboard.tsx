import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Coins,
  Compass,
  Crown,
  Flame,
  Sparkles,
  Star,
  Target,
  Trophy,
} from 'lucide-react';
import { getAvatarById } from '../data/avatars';
import { BADGES } from '../data/badges';
import { getVocabByWorld, VOCABULARY, WORLDS } from '../data/worlds';
import { AppView, BadgeDef, PlayerProgress, SmartRecommendation, WorldId } from '../types';
import {
  getCompletedWorldsCount,
  getLevelInfo,
  getTotalLearnedWords,
  getTotalStars,
} from '../utils/storage';
import { playClickSound } from '../utils/audio';

interface DashboardProps {
  progress: PlayerProgress;
  recommendation: SmartRecommendation;
  onNavigate: (view: AppView) => void;
  onActionRecommendation: () => void;
  onOpenWorld: (worldId: WorldId) => void;
}

const BADGE_ICONS: Record<BadgeDef['iconName'], React.ComponentType<{ className?: string }>> = {
  star: Star,
  compass: Compass,
  book: BookOpen,
  trophy: Trophy,
  flame: Flame,
  crown: Crown,
  sparkles: Sparkles,
  target: Target,
};

export const Dashboard: React.FC<DashboardProps> = ({
  progress,
  recommendation,
  onNavigate,
  onActionRecommendation,
  onOpenWorld,
}) => {
  const avatar = getAvatarById(progress.profile?.avatarId);
  const levelInfo = getLevelInfo(progress.xp);
  const totalLearned = getTotalLearnedWords(progress);
  const totalWords = VOCABULARY.length;
  const overallPct = Math.round((totalLearned / totalWords) * 100);
  const totalStars = getTotalStars(progress);
  const completedWorlds = getCompletedWorldsCount(progress);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Player Hero Profile Card */}
      <div className="card-storybook mb-6 flex flex-col gap-6 rounded-3xl bg-gradient-to-br from-sky-50 via-white to-violet-50 p-6 sm:flex-row sm:items-center sm:p-8">
        <img
          src={avatar.image}
          alt={avatar.name}
          referrerPolicy="no-referrer"
          className={`h-24 w-24 shrink-0 rounded-3xl border-4 border-white object-cover shadow-md sm:h-28 sm:w-28 ${avatar.bgClass}`}
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="font-display text-3xl font-bold text-slate-900">
              {progress.profile?.nickname || 'นักผจญภัย'}
            </h1>
            <span className="text-sm font-semibold text-sky-700">
              {levelInfo.titleTh} · Lv.{levelInfo.level}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            ระดับภาษาอังกฤษ:{' '}
            <strong className="text-violet-700">
              {progress.placement ? progress.placement.level : 'ยังไม่ได้ทดสอบวัดระดับ'}
            </strong>
            {progress.placement && (
              <span className="text-slate-500">
                {' '}
                (คะแนนล่าสุด {progress.placement.percentage}%)
              </span>
            )}
          </p>

          {/* XP Level Bar */}
          <div className="mt-4 max-w-lg">
            <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-600 tabular-nums">
              <span>ประสบการณ์สู่เลเวล {levelInfo.level + 1}</span>
              <span>
                {levelInfo.currentXpInLevel} / {levelInfo.xpPerLevel} XP
              </span>
            </div>
            <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-violet-500 to-pink-500 transition-all duration-500"
                style={{ width: `${levelInfo.percent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 sm:flex-col sm:shrink-0">
          <button
            type="button"
            onClick={() => {
              playClickSound();
              onNavigate('placement');
            }}
            className="btn-adventure rounded-xl border-2 border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            ทดสอบวัดระดับอีกครั้ง
          </button>
          <button
            type="button"
            onClick={() => {
              playClickSound();
              onNavigate('profile');
            }}
            className="btn-adventure rounded-xl border-2 border-sky-200 bg-sky-50 px-4 py-2 text-xs font-bold text-sky-800 hover:bg-sky-100"
          >
            แก้ไขโปรไฟล์
          </button>
        </div>
      </div>

      {/* 4 Key Stats Grid */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card-storybook rounded-3xl p-5">
          <p className="text-xs font-semibold text-slate-500">XP & คะแนนสะสม</p>
          <p className="mt-1 font-display text-3xl font-bold text-violet-700 tabular-nums">
            {progress.xp}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            คะแนนรวมจากเกม {progress.totalScore}
          </p>
        </div>

        <div className="card-storybook rounded-3xl p-5">
          <p className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
            <Coins className="h-3.5 w-3.5 text-amber-500" />
            เหรียญและดาว
          </p>
          <p className="mt-1 font-display text-3xl font-bold text-amber-600 tabular-nums">
            {progress.coins}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500 tabular-nums">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
            ดาวสะสม {totalStars} / 21
          </p>
        </div>

        <div className="card-storybook rounded-3xl p-5">
          <p className="text-xs font-semibold text-slate-500">คำศัพท์ที่เรียนรู้แล้ว</p>
          <p className="mt-1 font-display text-3xl font-bold text-sky-700 tabular-nums">
            {totalLearned} / {totalWords}
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-sky-500 transition-all"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>

        <div className="card-storybook rounded-3xl p-5">
          <p className="text-xs font-semibold text-slate-500">หมวดหมู่ที่เรียนจบ</p>
          <p className="mt-1 font-display text-3xl font-bold text-emerald-700 tabular-nums">
            {completedWorlds} / {WORLDS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            คอมโบสูงสุด {progress.bestStreak} ข้อ
          </p>
        </div>
      </div>

      {/* Recommended Next Mission */}
      <div className="card-storybook mb-8 flex flex-col justify-between gap-4 rounded-3xl border-amber-300 bg-amber-50/70 p-6 sm:flex-row sm:items-center">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800">
            <Sparkles className="h-4 w-4" />
            คำแนะนำสำหรับภารกิจถัดไป
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
            {recommendation.titleTh}
          </h2>
          <p className="mt-0.5 text-sm text-slate-700">{recommendation.reasonTh}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            playClickSound();
            onActionRecommendation();
          }}
          className="btn-adventure btn-primary-amber inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 font-display text-base font-bold text-slate-900 whitespace-nowrap shrink-0"
        >
          <span>{recommendation.actionLabelTh}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Two-Column: Worlds Progress & Badges */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Per-World Progress */}
        <section className="card-storybook rounded-3xl p-6">
          <h2 className="font-display text-xl font-bold text-slate-900">
            ความก้าวหน้าในแต่ละโลก
          </h2>
          <div className="mt-4 divide-y divide-slate-100">
            {WORLDS.map((w) => {
              const wp = progress.worlds[w.id];
              const wordCount = getVocabByWorld(w.id).length;
              const pct = Math.round((wp.learnedWordIds.length / wordCount) * 100);
              const totalAttempts = wp.correctCount + wp.wrongCount;
              const acc =
                totalAttempts > 0 ? Math.round((wp.correctCount / totalAttempts) * 100) : null;

              return (
                <div key={w.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="text-2xl">{w.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenWorld(w.id)}
                        className="truncate font-display text-sm font-bold text-slate-900 hover:text-sky-700"
                      >
                        {w.name}
                      </button>
                      <div className="flex items-center gap-0.5 shrink-0">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`h-3.5 w-3.5 ${
                              wp.stars >= s
                                ? 'fill-amber-400 text-amber-500'
                                : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: w.primaryColor }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-slate-500 tabular-nums">
                      {wp.learnedWordIds.length}/{wordCount} คำ ({pct}%)
                      {acc !== null ? ` · ความแม่นยำ ${acc}%` : ''}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Achievements & Badges */}
        <section className="card-storybook rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-slate-900">
              เหรียญรางวัลและความสำเร็จ
            </h2>
            <span className="text-xs font-bold text-slate-500 tabular-nums">
              ปลดล็อก {progress.unlockedBadgeIds.length} / {BADGES.length}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {BADGES.map((badge) => {
              const unlocked = progress.unlockedBadgeIds.includes(badge.id);
              const Icon = BADGE_ICONS[badge.iconName];
              return (
                <div
                  key={badge.id}
                  className={`flex items-start gap-3 rounded-2xl border p-3.5 transition-all ${
                    unlocked
                      ? 'border-amber-200 bg-amber-50/40'
                      : 'border-slate-100 bg-slate-50/70 opacity-60 grayscale'
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm ${badge.colorClass}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold leading-snug text-slate-900">
                      {badge.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-slate-600">
                      {badge.descriptionTh}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
