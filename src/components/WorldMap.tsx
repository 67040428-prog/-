import React, { useState } from 'react';
import { ArrowRight, BookOpen, Coins, Gamepad2, Sparkles, Star, Trophy } from 'lucide-react';
import { getVocabByWorld, WORLD_MAP_IMAGE, WORLDS } from '../data/worlds';
import { PlayerProgress, SmartRecommendation, WorldId } from '../types';
import { getLevelInfo, getTotalLearnedWords, getTotalStars } from '../utils/storage';
import { playClickSound } from '../utils/audio';

interface WorldMapProps {
  progress: PlayerProgress;
  recommendation: SmartRecommendation;
  onSelectWorldLearn: (worldId: WorldId) => void;
  onSelectWorldGame: (worldId: WorldId) => void;
  onActionRecommendation: () => void;
}

export const WorldMap: React.FC<WorldMapProps> = ({
  progress,
  recommendation,
  onSelectWorldLearn,
  onSelectWorldGame,
  onActionRecommendation,
}) => {
  const [mapError, setMapError] = useState(false);
  const [selectedWorldId, setSelectedWorldId] = useState<WorldId>(
    recommendation.targetWorldId || progress.lastPlayedWorldId || 'animals'
  );

  const selectedWorld = WORLDS.find((w) => w.id === selectedWorldId) || WORLDS[0];
  const selectedWP = progress.worlds[selectedWorld.id];
  const selectedTotalWords = getVocabByWorld(selectedWorld.id).length;
  const levelInfo = getLevelInfo(progress.xp);
  const totalLearned = getTotalLearnedWords(progress);
  const totalStars = getTotalStars(progress);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Top concise summary + Smart Recommendation */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-stretch">
        <div className="card-storybook flex flex-1 flex-col justify-between gap-4 rounded-3xl bg-gradient-to-br from-sky-50 via-white to-violet-50 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-700">
              <Sparkles className="h-4 w-4" />
              <span>ภารกิจแนะนำสำหรับคุณ</span>
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900 sm:text-2xl">
              {recommendation.titleTh}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{recommendation.reasonTh}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              playClickSound();
              onActionRecommendation();
            }}
            className="btn-adventure btn-primary-violet inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 font-display text-base font-bold text-white whitespace-nowrap shrink-0"
          >
            <span>{recommendation.actionLabelTh}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Compact player stats bar */}
        <div className="card-storybook grid grid-cols-4 gap-3 rounded-3xl p-4 sm:gap-5 lg:w-[360px] lg:shrink-0">
          <div className="flex flex-col items-center justify-center text-center">
            <span className="text-xs text-slate-500">ระดับ</span>
            <span className="mt-0.5 font-display text-xl font-bold text-sky-700 tabular-nums">
              Lv.{levelInfo.level}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center text-center">
            <span className="text-xs text-slate-500">XP</span>
            <span className="mt-0.5 font-display text-xl font-bold text-violet-700 tabular-nums">
              {progress.xp}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center text-center">
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Coins className="h-3.5 w-3.5 text-amber-500" />
              เหรียญ
            </span>
            <span className="mt-0.5 font-display text-xl font-bold text-amber-600 tabular-nums">
              {progress.coins}
            </span>
          </div>
          <div className="flex flex-col items-center justify-center text-center">
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-500" />
              ดาว
            </span>
            <span className="mt-0.5 font-display text-xl font-bold text-slate-900 tabular-nums">
              {totalStars}/21
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Fantasy Archipelago Map (Desktop & Tablet visual centerpiece) */}
      <div className="card-storybook mb-8 hidden overflow-hidden rounded-3xl bg-sky-200 p-2 md:block">
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-gradient-to-b from-sky-300 to-cyan-200">
          {!mapError && (
            <img
              src={WORLD_MAP_IMAGE}
              alt="แผนที่โลกแฟนตาซี English Adventure World"
              referrerPolicy="no-referrer"
              onError={() => setMapError(true)}
              className="h-full w-full object-cover"
            />
          )}

          {/* Subtle connecting quest path overlay */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <path
              d="M 20 28 Q 36 16 52 24 T 82 28 Q 79 42 70 49 Q 57 59 45 67 Q 30 78 17 73"
              fill="none"
              stroke="rgba(255,255,255,0.68)"
              strokeWidth="0.7"
              strokeDasharray="1.8 1.5"
              strokeLinecap="round"
            />
            <path
              d="M 70 49 Q 79 60 83 76"
              fill="none"
              stroke="rgba(255,255,255,0.68)"
              strokeWidth="0.7"
              strokeDasharray="1.8 1.5"
              strokeLinecap="round"
            />
          </svg>

          {/* 7 Interactive Island Markers */}
          {WORLDS.map((world) => {
            const wp = progress.worlds[world.id];
            const isSelected = selectedWorldId === world.id;
            const isRecommended = recommendation.targetWorldId === world.id;
            const wordTotal = getVocabByWorld(world.id).length;

            return (
              <button
                key={world.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  setSelectedWorldId(world.id);
                }}
                style={{ left: `${world.mapX}%`, top: `${world.mapY}%` }}
                className={`btn-adventure group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                  isSelected ? 'z-20 scale-110' : 'z-10 hover:z-20'
                }`}
              >
                <div
                  className={`relative flex h-14 w-14 items-center justify-center rounded-2xl border-3 bg-white text-3xl shadow-[0_6px_0_rgba(15,23,42,0.18)] transition-transform ${
                    isSelected
                      ? 'border-amber-400 ring-4 ring-amber-200/80'
                      : isRecommended
                      ? 'border-violet-500 ring-4 ring-violet-200/80'
                      : 'border-white'
                  }`}
                >
                  <span>{world.emoji}</span>
                </div>

                <div className="mt-1.5 rounded-xl bg-white/95 px-2.5 py-1 text-center shadow-md backdrop-blur-sm">
                  <p className="font-display text-xs font-bold leading-tight text-slate-900 whitespace-nowrap">
                    {world.name}
                  </p>
                  <div className="mt-0.5 flex items-center justify-center gap-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-3 w-3 ${
                          wp.stars >= s
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                    <span className="ml-1 text-[10px] font-bold text-slate-500 tabular-nums">
                      {wp.learnedWordIds.length}/{wordTotal}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Island Quick-Action Footer Bar */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-3xl border border-sky-100">
              {selectedWorld.emoji}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-xl font-bold text-slate-900">
                  {selectedWorld.name}
                </h3>
                <span className="text-sm text-slate-500">· {selectedWorld.nameTh}</span>
              </div>
              <p className="mt-0.5 text-sm text-slate-600">{selectedWorld.descriptionTh}</p>
              <p className="mt-1 text-xs font-semibold text-slate-500 tabular-nums">
                เรียนแล้ว {selectedWP.learnedWordIds.length}/{selectedTotalWords} คำ · ดาว {selectedWP.stars}/3 · แนะนำระดับ {selectedWorld.recommendedLevel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                onSelectWorldLearn(selectedWorld.id);
              }}
              className={`btn-adventure ${selectedWorld.buttonClass} inline-flex items-center gap-2 rounded-2xl px-5 py-3 font-display text-base font-bold text-white whitespace-nowrap`}
            >
              <BookOpen className="h-4 w-4" />
              <span>เรียนรู้คำศัพท์</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playClickSound();
                onSelectWorldGame(selectedWorld.id);
              }}
              className="btn-adventure inline-flex items-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-5 py-3 font-display text-base font-bold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Gamepad2 className="h-4 w-4" />
              <span>เล่นมินิเกม</span>
            </button>
          </div>
        </div>
      </div>

      {/* All 7 Worlds Grid (Mobile Primary + Desktop Directory) */}
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            อาณาจักรคำศัพท์ทั้ง 7 ดินแดน
          </h2>
          <p className="text-sm text-slate-600 tabular-nums">
            ความก้าวหน้าสะสม: เรียนรู้แล้ว {totalLearned} / 56 คำศัพท์
          </p>
        </div>
        {progress.placement && (
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700">
            <Trophy className="h-4 w-4" />
            <span>ระดับของคุณ: {progress.placement.level}</span>
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {WORLDS.map((world) => {
          const wp = progress.worlds[world.id];
          const totalWords = getVocabByWorld(world.id).length;
          const pct = Math.round((wp.learnedWordIds.length / totalWords) * 100);
          const isRecommended = recommendation.targetWorldId === world.id;

          return (
            <div
              key={world.id}
              className={`card-storybook flex flex-col justify-between rounded-3xl p-5 transition-colors ${
                isRecommended ? 'border-violet-400 bg-violet-50/30' : 'bg-white'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white bg-gradient-to-br from-slate-50 to-sky-50 text-3xl shadow-sm">
                    {world.emoji}
                  </div>
                  <div className="flex items-center gap-0.5 pt-1">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-5 w-5 ${
                          wp.stars >= s
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <h3 className="mt-3 font-display text-xl font-bold text-slate-900">
                  {world.name}
                </h3>
                <p className="text-xs font-semibold text-slate-500">
                  {world.nameTh} · {world.recommendedLevel}
                  {isRecommended ? ' · แนะนำ' : ''}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {world.descriptionTh}
                </p>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-600 tabular-nums">
                    <span>เรียนรู้คำศัพท์</span>
                    <span>
                      {wp.learnedWordIds.length} / {totalWords} คำ ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: world.primaryColor,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    onSelectWorldLearn(world.id);
                  }}
                  className={`btn-adventure ${world.buttonClass} flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-bold text-white`}
                >
                  <BookOpen className="h-4 w-4" />
                  <span>เรียนรู้</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    onSelectWorldGame(world.id);
                  }}
                  className="btn-adventure flex items-center justify-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-3 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Gamepad2 className="h-4 w-4" />
                  <span>เล่นเกม</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
