import React, { useMemo, useState } from 'react';
import { ArrowRight, Flame, RotateCcw, Star, Trophy, Volume2 } from 'lucide-react';
import { getVocabByWorld, getWorldById } from '../../data/worlds';
import { VocabItem, WorldId } from '../../types';
import { playClickSound, playCorrectSound, playFanfareSound, playWrongSound, speakEnglish } from '../../utils/audio';
import { GameResultPayload } from './WordMatchingGame';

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

type ChallengeMode = 'en-to-th' | 'th-to-en';

export const WordChallengeGame: React.FC<Props> = ({ worldId, onFinish, onBack }) => {
  const world = getWorldById(worldId);
  const allWords = getVocabByWorld(worldId);
  const [seed, setSeed] = useState(0);

  const questions = useMemo(() => {
    const targets = shuffle(allWords).slice(0, 8);
    return targets.map((target, idx) => {
      const mode: ChallengeMode = idx % 2 === 0 ? 'en-to-th' : 'th-to-en';
      const distractors = shuffle(allWords.filter((w) => w.id !== target.id)).slice(0, 3);
      return {
        target,
        mode,
        options: shuffle([target, ...distractors]),
      };
    });
  }, [allWords, seed]);

  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [points, setPoints] = useState(0);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const [correctIds, setCorrectIds] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  const q = questions[index];

  const handleSelect = (opt: VocabItem) => {
    if (selectedId || finished) return;
    setSelectedId(opt.id);
    if (opt.id === q.target.id) {
      playCorrectSound();
      const ns = streak + 1;
      const bonus = ns >= 3 ? 25 : 0;
      setCorrect((c) => c + 1);
      setStreak(ns);
      setBestStreak((b) => Math.max(b, ns));
      setPoints((p) => p + 40 + bonus);
      setCorrectIds((prev) => (prev.includes(q.target.id) ? prev : [...prev, q.target.id]));
    } else {
      playWrongSound();
      setWrong((w) => w + 1);
      setStreak(0);
      setMissedIds((prev) => (prev.includes(q.target.id) ? prev : [...prev, q.target.id]));
    }
  };

  const handleNext = () => {
    playClickSound();
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelectedId(null);
      return;
    }
    const pct = Math.round((correct / questions.length) * 100);
    const stars = pct >= 88 ? 3 : pct >= 62 ? 2 : 1;
    playFanfareSound();
    setFinished(true);
    onFinish({
      worldId,
      correct,
      wrong,
      score: points,
      bestStreak,
      missedWordIds: missedIds,
      correctWordIds: correctIds,
      stars,
    });
  };

  const resetGame = () => {
    playClickSound();
    setSeed((s) => s + 1);
    setIndex(0);
    setSelectedId(null);
    setCorrect(0);
    setWrong(0);
    setStreak(0);
    setBestStreak(0);
    setPoints(0);
    setMissedIds([]);
    setCorrectIds([]);
    setFinished(false);
  };

  if (finished) {
    const pct = Math.round((correct / questions.length) * 100);
    const stars = pct >= 88 ? 3 : pct >= 62 ? 2 : 1;
    return (
      <div className="card-storybook animate-pop-in rounded-3xl p-8 text-center">
        <Trophy className="mx-auto h-12 w-12 text-amber-500" />
        <h2 className="mt-3 font-display text-2xl font-bold text-slate-900">
          ท้าทาย Word Challenge สำเร็จ!
        </h2>
        <div className="mt-3 flex justify-center gap-1">
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              className={`h-8 w-8 ${s <= stars ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}`}
            />
          ))}
        </div>
        <p className="mt-3 text-xl font-bold text-amber-600 tabular-nums">{points} คะแนน</p>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          ตอบถูก {correct}/{questions.length} ข้อ ({pct}%) · คอมโบสูงสุด {bestStreak} ข้อต่อเนื่อง
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={resetGame}
            className="btn-adventure btn-primary-amber inline-flex items-center gap-2 rounded-2xl px-6 py-3 font-display text-base font-bold text-slate-900"
          >
            <RotateCcw className="h-4 w-4" />
            <span>ท้าทายอีกครั้ง</span>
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
    );
  }

  const isCorrect = selectedId === q.target.id;

  return (
    <div className="card-storybook rounded-3xl p-5 sm:p-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Word Challenge</h2>
          <p className="text-sm text-slate-600">
            ตอบคำถามสลับไทย–อังกฤษใน {world.name} เพื่อสะสมคอมโบโบนัส
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm font-bold tabular-nums">
          <span className="inline-flex items-center gap-1 text-orange-600">
            <Flame className="h-4 w-4" /> คอมโบ {streak}
          </span>
          <span className="text-amber-600">{points} คะแนน</span>
          <span className="text-slate-600">
            {index + 1}/{questions.length}
          </span>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-6 h-3 w-full overflow-hidden rounded-full bg-amber-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all duration-300"
          style={{ width: `${((index + (selectedId ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question Banner */}
      <div className="mb-6 rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 px-6 py-8 text-center">
        <p className="text-xs font-bold text-amber-800">
          {q.mode === 'en-to-th'
            ? 'แปลคำภาษาอังกฤษต่อไปนี้เป็นภาษาไทย'
            : 'คำภาษาไทยต่อไปนี้ ภาษาอังกฤษเขียนว่าอย่างไร?'}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
          <span className="font-display text-4xl font-bold text-slate-900 sm:text-5xl">
            {q.mode === 'en-to-th' ? q.target.word : q.target.meaningTh}
          </span>
          {q.mode === 'en-to-th' && (
            <button
              type="button"
              onClick={() => speakEnglish(q.target.word)}
              className="btn-adventure flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-200 text-amber-900 hover:bg-amber-300"
              aria-label="ฟังเสียงอ่าน"
            >
              <Volume2 className="h-6 w-6" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {q.options.map((opt) => {
          const chosen = selectedId === opt.id;
          const isTarget = opt.id === q.target.id;
          let style = 'border-slate-200 bg-white hover:border-amber-400 hover:bg-amber-50';
          if (selectedId) {
            if (isTarget) style = 'border-emerald-500 bg-emerald-50 text-emerald-900';
            else if (chosen) style = 'border-rose-400 bg-rose-50 text-rose-900';
            else style = 'border-slate-100 bg-slate-50 text-slate-400';
          }
          return (
            <button
              key={opt.id}
              type="button"
              disabled={Boolean(selectedId)}
              onClick={() => handleSelect(opt)}
              className={`btn-adventure rounded-2xl border-2 px-5 py-4 text-center font-display text-xl font-bold transition-all ${style}`}
            >
              {q.mode === 'en-to-th' ? opt.meaningTh : opt.word}
            </button>
          );
        })}
      </div>

      {selectedId && (
        <div
          className={`mt-6 flex flex-col gap-4 rounded-2xl border-2 p-4 sm:flex-row sm:items-center sm:justify-between ${
            isCorrect ? 'border-emerald-200 bg-emerald-50' : 'border-rose-200 bg-rose-50'
          }`}
        >
          <div>
            <p className={`font-display text-lg font-bold ${isCorrect ? 'text-emerald-800' : 'text-rose-800'}`}>
              {isCorrect
                ? streak >= 3
                  ? `สุดยอด! คอมโบ ${streak} (+25 โบนัส)`
                  : 'ถูกต้อง! ได้รับ +40 คะแนน'
                : `คำตอบที่ถูกคือ ${q.target.word} (${q.target.meaningTh})`}
            </p>
            <p className="text-sm text-slate-700">
              ตัวอย่าง: {q.target.exampleEn} ({q.target.exampleTh})
            </p>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="btn-adventure btn-primary-amber inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-display text-base font-bold text-slate-900 whitespace-nowrap"
          >
            <span>{index + 1 === questions.length ? 'ดูผลคะแนนรวม' : 'ข้อถัดไป'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};
