import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Gamepad2,
  Volume2,
} from 'lucide-react';
import { getVocabByWorld, getWorldById } from '../data/worlds';
import { WorldId } from '../types';
import { VocabArt } from './VocabArt';
import { playClickSound, speakEnglish } from '../utils/audio';

interface LearningModeProps {
  worldId: WorldId;
  learnedWordIds: string[];
  onMarkLearned: (wordId: string, worldId: WorldId) => void;
  onBackToMap: () => void;
  onGoToGames: (worldId: WorldId) => void;
}

export const LearningMode: React.FC<LearningModeProps> = ({
  worldId,
  learnedWordIds,
  onMarkLearned,
  onBackToMap,
  onGoToGames,
}) => {
  const world = getWorldById(worldId);
  const words = getVocabByWorld(worldId);
  const [index, setIndex] = useState(0);

  const current = words[index] || words[0];
  const isLearned = learnedWordIds.includes(current.id);
  const learnedInWorld = words.filter((w) => learnedWordIds.includes(w.id)).length;

  const handleNext = () => {
    playClickSound();
    if (!isLearned) {
      onMarkLearned(current.id, worldId);
    }
    if (index + 1 < words.length) {
      setIndex((i) => i + 1);
    }
  };

  const handlePrev = () => {
    playClickSound();
    if (index > 0) setIndex((i) => i - 1);
  };

  const isLast = index === words.length - 1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Top breadcrumb & world progress */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            playClickSound();
            onBackToMap();
          }}
          className="btn-adventure inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>แผนที่โลก</span>
        </button>

        <div className="text-center">
          <h1 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
            {world.name}
          </h1>
          <p className="text-xs font-semibold text-slate-500 tabular-nums">
            {world.nameTh} · เรียนรู้แล้ว {learnedInWorld} / {words.length} คำ
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playClickSound();
            onGoToGames(worldId);
          }}
          className="btn-adventure btn-primary-amber inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold text-slate-900 whitespace-nowrap"
        >
          <Gamepad2 className="h-4 w-4" />
          <span>เล่นมินิเกม</span>
        </button>
      </div>

      {/* Word selector stepper */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {words.map((item, idx) => {
          const active = idx === index;
          const done = learnedWordIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playClickSound();
                setIndex(idx);
              }}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-all ${
                active
                  ? 'border-sky-500 bg-sky-100 text-sky-900'
                  : done
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-sky-300'
              }`}
            >
              <span>{item.word}</span>
              {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
            </button>
          );
        })}
      </div>

      {/* Main Flashcard Learning Stage */}
      <div className="card-storybook animate-pop-in rounded-[2rem] p-6 sm:p-10">
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[auto_1fr]">
          {/* Picture Card */}
          <div className="flex flex-col items-center">
            <VocabArt item={current} size="lg" className="animate-float-gentle" />
            <p className="mt-3 text-xs font-semibold text-slate-500 tabular-nums">
              คำที่ {index + 1} จาก {words.length}
            </p>
          </div>

          {/* Word Information */}
          <div className="text-center md:text-left">
            <div className="flex flex-wrap items-center justify-center gap-3 md:justify-start">
              <h2 className="font-display text-4xl font-bold text-slate-900 sm:text-5xl">
                {current.word}
              </h2>
              <button
                type="button"
                onClick={() => speakEnglish(current.word)}
                className="btn-adventure btn-primary-blue inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold text-white"
              >
                <Volume2 className="h-5 w-5" />
                <span>ฟังเสียงอ่าน</span>
              </button>
            </div>

            <p className="mt-2 font-mono text-sm font-medium text-sky-700">
              {current.phonetic}
            </p>

            <div className="mt-4 inline-block rounded-2xl border border-amber-200 bg-amber-50 px-5 py-2">
              <p className="text-xs font-semibold text-amber-700">ความหมายภาษาไทย</p>
              <p className="font-display text-2xl font-bold text-slate-900">
                {current.meaningTh}
              </p>
            </div>

            {/* Example Sentence */}
            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-violet-700">ตัวอย่างประโยค</p>
                  <p className="mt-1 text-base font-bold text-slate-900 sm:text-lg">
                    {current.exampleEn}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">{current.exampleTh}</p>
                </div>
                <button
                  type="button"
                  onClick={() => speakEnglish(current.exampleEn, 0.85)}
                  className="btn-adventure flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 hover:bg-violet-200"
                  aria-label="ฟังเสียงอ่านตัวอย่างประโยค"
                  title="ฟังตัวอย่างประโยค"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Mark learned button */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 md:justify-start">
              <button
                type="button"
                onClick={() => onMarkLearned(current.id, worldId)}
                disabled={isLearned}
                className={`btn-adventure inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold ${
                  isLearned
                    ? 'border-2 border-emerald-300 bg-emerald-50 text-emerald-800 cursor-default'
                    : 'btn-primary-mint text-white'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{isLearned ? 'จำคำศัพท์นี้ได้แล้ว' : 'บันทึกว่าเรียนแล้ว (+15 XP)'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Footer */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-100 pt-6">
          <button
            type="button"
            onClick={handlePrev}
            disabled={index === 0}
            className="btn-adventure inline-flex items-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-5 py-3 font-display text-base font-bold text-slate-700 disabled:opacity-40"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>ก่อนหน้า</span>
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={handleNext}
              className={`btn-adventure ${world.buttonClass} inline-flex items-center gap-2 rounded-2xl px-7 py-3 font-display text-base font-bold text-white`}
            >
              <span>Next (คำถัดไป)</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (!isLearned) onMarkLearned(current.id, worldId);
                onGoToGames(worldId);
              }}
              className="btn-adventure btn-primary-amber inline-flex items-center gap-2 rounded-2xl px-7 py-3 font-display text-base font-bold text-slate-900"
            >
              <Gamepad2 className="h-5 w-5" />
              <span>ทดสอบด้วยมินิเกม!</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
