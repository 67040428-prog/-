import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Volume2, XCircle, Award } from 'lucide-react';
import { PLACEMENT_QUESTIONS } from '../data/placementQuestions';
import { PlacementResult, WorldId } from '../types';
import { evaluatePlacementLevel } from '../utils/storage';
import { playClickSound, playCorrectSound, playFanfareSound, playWrongSound, speakEnglish } from '../utils/audio';

interface PlacementTestProps {
  existingResult: PlacementResult | null;
  onComplete: (result: PlacementResult) => void;
  onGoToMap: () => void;
}

export const PlacementTest: React.FC<PlacementTestProps> = ({
  existingResult,
  onComplete,
  onGoToMap,
}) => {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [weakWorlds, setWeakWorlds] = useState<WorldId[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [result, setResult] = useState<PlacementResult | null>(null);

  // Matching question state
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [matchedWords, setMatchedWords] = useState<Record<string, string>>({});
  const [matchError, setMatchError] = useState(false);

  const current = PLACEMENT_QUESTIONS[index];
  const shuffledMeanings = useMemo(() => {
    if (current.type !== 'matching') return [];
    return [...current.pairs].reverse();
  }, [current]);

  const handleRestart = () => {
    playClickSound();
    setIndex(0);
    setScore(0);
    setWeakWorlds([]);
    setSelectedAnswer(null);
    setIsSubmitted(false);
    setIsCorrect(false);
    setResult(null);
    setSelectedWord(null);
    setMatchedWords({});
    setMatchError(false);
  };

  const handleSelectOption = (optionValue: string, correctValue: string) => {
    if (isSubmitted) return;
    setSelectedAnswer(optionValue);
    const correct = optionValue === correctValue;
    setIsCorrect(correct);
    setIsSubmitted(true);
    if (correct) {
      playCorrectSound();
      setScore((s) => s + 1);
    } else {
      playWrongSound();
      setWeakWorlds((prev) => (prev.includes(current.worldId) ? prev : [...prev, current.worldId]));
    }
  };

  const handleMatchMeaning = (meaningTh: string) => {
    if (current.type !== 'matching' || isSubmitted || !selectedWord) return;
    const targetPair = current.pairs.find((p) => p.word === selectedWord);
    if (!targetPair) return;

    if (targetPair.meaningTh === meaningTh) {
      playCorrectSound();
      const nextMatched = { ...matchedWords, [selectedWord]: meaningTh };
      setMatchedWords(nextMatched);
      setSelectedWord(null);
      setMatchError(false);

      if (Object.keys(nextMatched).length === current.pairs.length) {
        setIsCorrect(true);
        setIsSubmitted(true);
        setScore((s) => s + 1);
      }
    } else {
      playWrongSound();
      setMatchError(true);
      setWeakWorlds((prev) => (prev.includes(current.worldId) ? prev : [...prev, current.worldId]));
      window.setTimeout(() => setMatchError(false), 500);
    }
  };

  const handleNext = () => {
    playClickSound();
    if (index + 1 < PLACEMENT_QUESTIONS.length) {
      setIndex((i) => i + 1);
      setSelectedAnswer(null);
      setIsSubmitted(false);
      setIsCorrect(false);
      setSelectedWord(null);
      setMatchedWords({});
      return;
    }

    const total = PLACEMENT_QUESTIONS.length;
    const percentage = Math.round((score / total) * 100);
    const evaluation = evaluatePlacementLevel(percentage);
    const finalResult: PlacementResult = {
      score,
      total,
      percentage,
      level: evaluation.level,
      recommendationTh: evaluation.recommendationTh,
      completedAt: new Date().toISOString(),
      weakWorldIds: weakWorlds,
    };
    playFanfareSound();
    setResult(finalResult);
    onComplete(finalResult);
  };

  if (result) {
    const levelColorMap = {
      Beginner: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      Elementary: 'bg-sky-100 text-sky-800 border-sky-300',
      Intermediate: 'bg-violet-100 text-violet-800 border-violet-300',
      Advanced: 'bg-amber-100 text-amber-900 border-amber-300',
    };

    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <div className="card-storybook animate-pop-in rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-orange-400 text-white shadow-lg">
            <Award className="h-10 w-10" />
          </div>

          <h1 className="mt-5 font-display text-3xl font-bold text-slate-900">
            ผลการทดสอบวัดระดับของคุณ
          </h1>
          <p className="mt-2 text-base font-semibold text-slate-600 tabular-nums">
            ตอบถูก {result.score} / {result.total} ข้อ ({result.percentage}%)
          </p>

          <div
            className={`mt-5 inline-block rounded-2xl border-2 px-6 py-2.5 font-display text-2xl font-bold ${levelColorMap[result.level]}`}
          >
            {result.level}
          </div>

          <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-slate-700 sm:text-base">
            {result.recommendationTh}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onGoToMap}
              className="btn-adventure btn-primary-blue inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 font-display text-lg font-bold text-white"
            >
              <Compass className="h-5 w-5" />
              <span>เข้าสู่แผนที่โลก</span>
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="btn-adventure rounded-2xl border-2 border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              ทดสอบใหม่อีกครั้ง
            </button>
          </div>
        </div>
      </div>
    );
  }

  const progressPct = Math.round(((index + (isSubmitted ? 1 : 0)) / PLACEMENT_QUESTIONS.length) * 100);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            แบบทดสอบวัดระดับภาษาอังกฤษ
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            ข้อที่ {index + 1} จาก {PLACEMENT_QUESTIONS.length} · คะแนนปัจจุบัน {score}
            {existingResult ? ` · ระดับล่าสุด ${existingResult.level}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToMap}
          className="text-sm font-semibold text-slate-500 hover:text-sky-700"
        >
          ข้ามไปแผนที่โลก
        </button>
      </div>

      {/* Progress Bar */}
      <div className="mb-6 h-3.5 w-full overflow-hidden rounded-full bg-sky-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-400 to-violet-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="card-storybook rounded-3xl p-6 sm:p-8">
        <p className="text-xs font-bold text-violet-700">
          {current.type === 'multiple-choice'
            ? 'เลือกคำตอบที่ถูกต้อง'
            : current.type === 'picture'
            ? 'เลือกภาพให้ตรงกับคำศัพท์'
            : 'จับคู่คำศัพท์กับความหมาย'}
        </p>

        <div className="mt-2 flex items-start justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
            {current.promptTh}
          </h2>
          {(current.type === 'picture' || (current.type === 'multiple-choice' && current.promptEn)) && (
            <button
              type="button"
              onClick={() =>
                speakEnglish(
                  current.type === 'picture'
                    ? current.targetWord
                    : current.promptEn || ''
                )
              }
              className="btn-adventure flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700 hover:bg-sky-200"
              aria-label="ฟังเสียงอ่าน"
              title="ฟังเสียงอ่าน"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Multiple Choice */}
        {current.type === 'multiple-choice' && (
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {current.options.map((opt) => {
              const chosen = selectedAnswer === opt;
              const isRightOpt = opt === current.correctAnswer;
              let style = 'border-slate-200 bg-white hover:border-sky-400 hover:bg-sky-50';
              if (isSubmitted) {
                if (isRightOpt) style = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                else if (chosen) style = 'border-rose-400 bg-rose-50 text-rose-900';
                else style = 'border-slate-100 bg-slate-50 text-slate-400';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isSubmitted}
                  onClick={() => handleSelectOption(opt, current.correctAnswer)}
                  className={`btn-adventure flex items-center justify-between rounded-2xl border-2 px-5 py-4 text-left text-base font-bold transition-colors ${style}`}
                >
                  <span>{opt}</span>
                  {isSubmitted && isRightOpt && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                  {isSubmitted && chosen && !isRightOpt && <XCircle className="h-5 w-5 text-rose-500" />}
                </button>
              );
            })}
          </div>
        )}

        {/* Picture Quiz */}
        {current.type === 'picture' && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {current.options.map((opt) => {
              const chosen = selectedAnswer === opt.id;
              const isRightOpt = opt.id === current.correctOptionId;
              let style = 'border-slate-200 bg-sky-50/40 hover:border-sky-400 hover:bg-sky-50';
              if (isSubmitted) {
                if (isRightOpt) style = 'border-emerald-500 bg-emerald-50';
                else if (chosen) style = 'border-rose-400 bg-rose-50';
                else style = 'border-slate-100 bg-slate-50 opacity-50';
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isSubmitted}
                  onClick={() => handleSelectOption(opt.id, current.correctOptionId)}
                  className={`btn-adventure flex flex-col items-center justify-center rounded-2xl border-2 p-5 transition-all ${style}`}
                >
                  <span className="text-5xl leading-none sm:text-6xl">{opt.emoji}</span>
                  {isSubmitted && (
                    <span className="mt-2.5 text-sm font-bold text-slate-700">{opt.label}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Matching Question */}
        {current.type === 'matching' && (
          <div className="mt-6">
            <p className="mb-3 text-xs text-slate-500">
              กดเลือกคำภาษาอังกฤษด้านซ้าย แล้วกดความหมายภาษาไทยที่ตรงกันด้านขวา
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-3">
                {current.pairs.map((pair) => {
                  const isMatched = Boolean(matchedWords[pair.word]);
                  const isActive = selectedWord === pair.word;
                  return (
                    <button
                      key={pair.word}
                      type="button"
                      disabled={isMatched}
                      onClick={() => {
                        playClickSound();
                        speakEnglish(pair.word);
                        setSelectedWord(pair.word);
                      }}
                      className={`btn-adventure flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-left font-display text-lg font-bold ${
                        isMatched
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                          : isActive
                          ? 'border-sky-500 bg-sky-100 text-sky-900'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300'
                      }`}
                    >
                      <span>{pair.word}</span>
                      {isMatched && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3">
                {shuffledMeanings.map((pair) => {
                  const isMatched = Object.values(matchedWords).includes(pair.meaningTh);
                  return (
                    <button
                      key={pair.meaningTh}
                      type="button"
                      disabled={isMatched || !selectedWord}
                      onClick={() => handleMatchMeaning(pair.meaningTh)}
                      className={`btn-adventure flex w-full items-center justify-center rounded-2xl border-2 px-4 py-3.5 text-base font-bold ${
                        isMatched
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                          : matchError
                          ? 'border-rose-300 bg-rose-50 text-rose-800'
                          : selectedWord
                          ? 'border-violet-300 bg-violet-50 text-violet-900 hover:border-violet-500'
                          : 'border-slate-200 bg-slate-50 text-slate-500'
                      }`}
                    >
                      {pair.meaningTh}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Feedback Box */}
        {isSubmitted && (
          <div
            className={`mt-6 flex flex-col gap-4 rounded-2xl border-2 p-4 sm:flex-row sm:items-center sm:justify-between ${
              isCorrect ? 'border-emerald-200 bg-emerald-50' : 'border-rose-200 bg-rose-50'
            }`}
          >
            <div>
              <p className={`font-display text-lg font-bold ${isCorrect ? 'text-emerald-800' : 'text-rose-800'}`}>
                {isCorrect ? 'ถูกต้อง! เก่งมากเลย' : 'ยังไม่ถูกต้อง ลองจำคำนี้นะ'}
              </p>
              <p className="mt-0.5 text-sm text-slate-700">{current.explanationTh}</p>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="btn-adventure btn-primary-blue inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-display text-base font-bold text-white whitespace-nowrap shrink-0"
            >
              <span>{index + 1 === PLACEMENT_QUESTIONS.length ? 'ดูผลระดับภาษา' : 'ข้อถัดไป'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
