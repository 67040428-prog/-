import React, { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, Star, Trophy, Volume2 } from 'lucide-react';
import { getVocabByWorld, getWorldById } from '../../data/worlds';
import { VocabItem, WorldId } from '../../types';
import { VocabArt } from '../VocabArt';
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

export const MissingWordGame: React.FC<Props> = ({ worldId, onFinish, onBack }) => {
  const world = getWorldById(worldId);
  const allWords = getVocabByWorld(worldId);
  const [seed, setSeed] = useState(0);

  const questions = useMemo(() => {
    const targets = shuffle(allWords).slice(0, 6);
    return targets.map((target) => {
      const distractors = shuffle(allWords.filter((w) => w.id !== target.id)).slice(0, 3);
      return {
        target,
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
      setCorrect((c) => c + 1);
      setStreak(ns);
      setBestStreak((b) => Math.max(b, ns));
      setCorrectIds((prev) => (prev.includes(q.target.id) ? prev : [...prev, q.target.id]));
      speakEnglish(q.target.exampleEn);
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
    const stars = pct >= 90 ? 3 : pct >= 65 ? 2 : 1;
    playFanfareSound();
    setFinished(true);
    onFinish({
      worldId,
      correct,
      wrong,
      score: correct * 35 + bestStreak * 12,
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
    setMissedIds([]);
    setCorrectIds([]);
    setFinished(false);
  };

  if (finished) {
    const pct = Math.round((correct / questions.length) * 100);
    const stars = pct >= 90 ? 3 : pct >= 65 ? 2 : 1;
    return (
      <div className="card-storybook animate-pop-in rounded-3xl p-8 text-center">
        <Trophy className="mx-auto h-12 w-12 text-amber-500" />
        <h2 className="mt-3 font-display text-2xl font-bold text-slate-900">เติมคำครบทั้งประโยคแล้ว!</h2>
        <div className="mt-3 flex justify-center gap-1">
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              className={`h-8 w-8 ${s <= stars ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}`}
            />
          ))}
        </div>
        <p className="mt-3 text-base font-semibold text-slate-700 tabular-nums">
          ตอบถูก {correct} / {questions.length} ข้อ ({pct}%) · คอมโบสูงสุด {bestStreak}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={resetGame}
            className="btn-adventure btn-primary-violet inline-flex items-center gap-2 rounded-2xl px-6 py-3 font-display text-base font-bold text-white"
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
    );
  }

  const isCorrect = selectedId === q.target.id;
  const parts = q.target.exampleBlank.split('___');

  return (
    <div className="card-storybook rounded-3xl p-5 sm:p-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Missing Word</h2>
          <p className="text-sm text-slate-600">เติมคำศัพท์ที่หายไปในประโยค ({world.name})</p>
        </div>
        <p className="text-sm font-bold text-slate-700 tabular-nums">
          ข้อ {index + 1}/{questions.length} · ถูก {correct}
        </p>
      </div>

      {/* Sentence Prompt + Visual Clue */}
      <div className="mb-6 flex flex-col items-center gap-5 rounded-3xl border border-violet-100 bg-violet-50/60 p-6 sm:flex-row">
        <VocabArt item={q.target} size="md" className="shrink-0" />
        <div className="flex-1 text-center sm:text-left">
          <p className="font-display text-2xl font-bold leading-snug text-slate-900 sm:text-3xl">
            {parts[0]}
            <span
              className={`mx-1.5 inline-block min-w-[110px] rounded-xl border-b-4 px-3 py-0.5 text-center ${
                selectedId
                  ? isCorrect
                    ? 'border-emerald-500 bg-emerald-100 text-emerald-900'
                    : 'border-rose-400 bg-rose-100 text-rose-900'
                  : 'border-violet-400 bg-white text-violet-600'
              }`}
            >
              {selectedId ? q.target.word : '_____'}
            </span>
            {parts[1]}
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
            <p className="text-sm text-slate-600">คำแปล: {q.target.exampleTh}</p>
            <button
              type="button"
              onClick={() => speakEnglish(q.target.exampleEn, 0.86)}
              className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-violet-700 border border-violet-200 hover:bg-violet-100"
            >
              <Volume2 className="h-3.5 w-3.5" />
              ฟังประโยคเต็ม
            </button>
          </div>
        </div>
      </div>

      {/* Choices */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {q.options.map((opt) => {
          const chosen = selectedId === opt.id;
          const isTarget = opt.id === q.target.id;
          let style = 'border-slate-200 bg-white hover:border-violet-400 hover:bg-violet-50';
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
              className={`btn-adventure rounded-2xl border-2 px-4 py-4 font-display text-xl font-bold transition-all ${style}`}
            >
              {opt.word}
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
              {isCorrect ? 'ถูกต้อง! ประโยคสมบูรณ์แบบ' : 'ยังไม่ใช่นะ คำตอบที่ถูกคือ ' + q.target.word}
            </p>
            <p className="text-sm text-slate-700">
              {q.target.word} แปลว่า "{q.target.meaningTh}" — ประโยคเต็มคือ "{q.target.exampleEn}"
            </p>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="btn-adventure btn-primary-violet inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-display text-base font-bold text-white whitespace-nowrap"
          >
            <span>{index + 1 === questions.length ? 'ดูสรุปคะแนน' : 'ข้อถัดไป'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};
