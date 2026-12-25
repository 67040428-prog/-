import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Star, Trophy, Volume2 } from 'lucide-react';
import { getVocabByWorld, getWorldById } from '../../data/worlds';
import { WorldId } from '../../types';
import { VocabArt } from '../VocabArt';
import { playClickSound, playCorrectSound, playFanfareSound, playWrongSound, speakEnglish } from '../../utils/audio';

export interface GameResultPayload {
  worldId: WorldId;
  correct: number;
  wrong: number;
  score: number;
  bestStreak: number;
  missedWordIds: string[];
  correctWordIds: string[];
  stars: number;
}

interface Props {
  worldId: WorldId;
  onFinish: (result: GameResultPayload) => void;
  onBack: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const WordMatchingGame: React.FC<Props> = ({ worldId, onFinish, onBack }) => {
  const world = getWorldById(worldId);
  const [roundSeed, setRoundSeed] = useState(0);

  const pairs = useMemo(() => shuffle(getVocabByWorld(worldId)).slice(0, 6), [worldId, roundSeed]);
  const shuffledImages = useMemo(() => shuffle(pairs), [pairs]);

  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongCount, setWrongCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [finished, setFinished] = useState(false);

  const handleSelectImage = (imgWordId: string) => {
    if (!selectedWordId || matchedIds.includes(imgWordId) || finished) return;
    const target = pairs.find((p) => p.id === selectedWordId);
    const chosen = pairs.find((p) => p.id === imgWordId);
    if (!target || !chosen) return;

    if (selectedWordId === imgWordId) {
      playCorrectSound();
      const nextMatched = [...matchedIds, imgWordId];
      const nextStreak = streak + 1;
      setMatchedIds(nextMatched);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setSelectedWordId(null);
      setFeedback({
        ok: true,
        text: `เยี่ยมมาก! ${target.word} แปลว่า "${target.meaningTh}"`,
      });

      if (nextMatched.length === pairs.length) {
        const totalAttempts = pairs.length + wrongCount;
        const pct = Math.round((pairs.length / Math.max(1, totalAttempts)) * 100);
        const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
        const score = pairs.length * 25 + Math.max(0, 60 - wrongCount * 10);
        playFanfareSound();
        setFinished(true);
        onFinish({
          worldId,
          correct: pairs.length,
          wrong: wrongCount,
          score,
          bestStreak: Math.max(bestStreak, nextStreak),
          missedWordIds: missedIds,
          correctWordIds: pairs.map((p) => p.id),
          stars,
        });
      }
    } else {
      playWrongSound();
      setWrongCount((w) => w + 1);
      setStreak(0);
      setMissedIds((prev) => (prev.includes(target.id) ? prev : [...prev, target.id]));
      setFeedback({
        ok: false,
        text: `ยังไม่ตรง! ภาพที่เลือกคือ ${chosen.word} (${chosen.meaningTh}) ลองหาภาพของ "${target.word}" อีกครั้ง`,
      });
    }
  };

  const resetGame = () => {
    playClickSound();
    setRoundSeed((s) => s + 1);
    setSelectedWordId(null);
    setMatchedIds([]);
    setWrongCount(0);
    setStreak(0);
    setBestStreak(0);
    setMissedIds([]);
    setFeedback(null);
    setFinished(false);
  };

  const starsEarned = (() => {
    const pct = Math.round((pairs.length / Math.max(1, pairs.length + wrongCount)) * 100);
    return pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
  })();

  return (
    <div className="card-storybook rounded-3xl p-5 sm:p-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Word Matching</h2>
          <p className="text-sm text-slate-600">
            จับคู่คำศัพท์ {world.name} กับรูปภาพให้ครบทั้ง {pairs.length} คู่
          </p>
        </div>
        <div className="text-sm font-bold text-slate-700 tabular-nums">
          จับคู่แล้ว {matchedIds.length}/{pairs.length} · พลาด {wrongCount}
        </div>
      </div>

      {feedback && (
        <div
          className={`mb-5 rounded-2xl border-2 px-4 py-3 text-sm font-semibold ${
            feedback.ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {finished ? (
        <div className="animate-pop-in rounded-3xl border-2 border-amber-200 bg-amber-50/70 p-8 text-center">
          <Trophy className="mx-auto h-12 w-12 text-amber-500" />
          <h3 className="mt-3 font-display text-2xl font-bold text-slate-900">
            จับคู่สำเร็จครบทุกคำ!
          </h3>
          <div className="mt-3 flex items-center justify-center gap-1">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`h-8 w-8 ${
                  s <= starsEarned ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                }`}
              />
            ))}
          </div>
          <p className="mt-3 text-sm text-slate-700 tabular-nums">
            ตอบพลาด {wrongCount} ครั้ง · คอมโบสูงสุด {bestStreak}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetGame}
              className="btn-adventure btn-primary-blue inline-flex items-center gap-2 rounded-2xl px-6 py-3 font-display text-base font-bold text-white"
            >
              <RotateCcw className="h-4 w-4" />
              <span>เล่นอีกครั้ง</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="btn-adventure rounded-2xl border-2 border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700"
            >
              เลือกเกมอื่น
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* English Words Column */}
          <div>
            <p className="mb-3 text-xs font-bold text-sky-700">1. กดเลือกคำศัพท์ภาษาอังกฤษ</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-1">
              {pairs.map((item) => {
                const isMatched = matchedIds.includes(item.id);
                const isActive = selectedWordId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isMatched}
                    onClick={() => {
                      playClickSound();
                      speakEnglish(item.word);
                      setSelectedWordId(item.id);
                    }}
                    className={`btn-adventure flex items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-left transition-all ${
                      isMatched
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800 opacity-75'
                        : isActive
                        ? 'border-sky-500 bg-sky-100 text-sky-900 shadow-[0_4px_0_#0284c7]'
                        : 'border-slate-200 bg-white text-slate-900 hover:border-sky-300'
                    }`}
                  >
                    <span className="font-display text-lg font-bold">{item.word}</span>
                    {isMatched ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Volume2 className="h-4 w-4 text-sky-600" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pictures Column */}
          <div>
            <p className="mb-3 text-xs font-bold text-violet-700">2. กดภาพที่ตรงกับคำศัพท์</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {shuffledImages.map((item) => {
                const isMatched = matchedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isMatched || !selectedWordId}
                    onClick={() => handleSelectImage(item.id)}
                    className={`btn-adventure flex flex-col items-center justify-center rounded-2xl border-2 p-2.5 transition-all ${
                      isMatched
                        ? 'border-emerald-300 bg-emerald-50 opacity-70'
                        : selectedWordId
                        ? 'border-violet-200 bg-white hover:border-violet-500'
                        : 'border-slate-200 bg-slate-50 opacity-80'
                    }`}
                  >
                    <VocabArt item={item} size="sm" />
                    {isMatched && (
                      <span className="mt-1.5 text-xs font-bold text-emerald-700">
                        {item.meaningTh}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
