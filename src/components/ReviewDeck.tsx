import React, { useMemo, useState } from 'react';
import { CheckCircle2, Compass, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { getVocabById, VOCABULARY } from '../data/worlds';
import { VocabItem } from '../types';
import { VocabArt } from './VocabArt';
import { playClickSound, playCorrectSound, playWrongSound, speakEnglish } from '../utils/audio';

interface ReviewDeckProps {
  weakWordIds: string[];
  onMasterWord: (wordId: string) => void;
  onGoToMap: () => void;
}

export const ReviewDeck: React.FC<ReviewDeckProps> = ({
  weakWordIds,
  onMasterWord,
  onGoToMap,
}) => {
  const weakItems = useMemo(
    () =>
      weakWordIds
        .map((id) => getVocabById(id))
        .filter((item): item is VocabItem => Boolean(item)),
    [weakWordIds]
  );

  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [practiceChoices, setPracticeChoices] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const activeWord = useMemo(
    () => weakItems.find((w) => w.id === selectedWordId) || weakItems[0] || null,
    [weakItems, selectedWordId]
  );

  const startQuickQuiz = (target: VocabItem) => {
    playClickSound();
    const others = VOCABULARY.filter((v) => v.id !== target.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((v) => v.meaningTh);
    setPracticeChoices([target.meaningTh, ...others].sort(() => Math.random() - 0.5));
    setSelectedWordId(target.id);
    setFeedback(null);
    speakEnglish(target.word);
  };

  const handleAnswer = (meaningTh: string) => {
    if (!activeWord) return;
    if (meaningTh === activeWord.meaningTh) {
      playCorrectSound();
      setFeedback({
        ok: true,
        text: `เยี่ยมมาก! คุณจำคำว่า "${activeWord.word}" ได้แม่นแล้ว (+20 XP)`,
      });
      onMasterWord(activeWord.id);
      setPracticeChoices([]);
      setSelectedWordId(null);
    } else {
      playWrongSound();
      setFeedback({
        ok: false,
        text: `ยังไม่ใช่ คำว่า "${activeWord.word}" แปลว่า "${activeWord.meaningTh}" ลองกดทบทวนอีกครั้งนะ`,
      });
    }
  };

  if (weakItems.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center sm:px-6">
        <div className="card-storybook animate-pop-in rounded-3xl p-8 sm:p-10">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <Sparkles className="h-10 w-10" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-bold text-slate-900">
            ไม่มีคำศัพท์ที่ต้องทบทวนในตอนนี้
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            ยอดเยี่ยมมาก! คุณยังไม่พลาดคำศัพท์หรือได้ทบทวนครบทุกคำเรียบร้อยแล้ว
            ออกผจญภัยเก็บดาวในโลกใหม่ได้เลย
          </p>
          <button
            type="button"
            onClick={() => {
              playClickSound();
              onGoToMap();
            }}
            className="btn-adventure btn-primary-blue mt-7 inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 font-display text-lg font-bold text-white"
          >
            <Compass className="h-5 w-5" />
            <span>กลับไปยังแผนที่โลก</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          ทบทวนคำศัพท์ที่ยังจำไม่แม่น
        </h1>
        <p className="mt-1 text-sm text-slate-600 sm:text-base tabular-nums">
          พบคำศัพท์ที่ระบบแนะนำให้ทบทวน {weakItems.length} คำ · ตอบให้ถูกต้องเพื่อปลดออกจากคลังทบทวนและรับโบนัส +20 XP
        </p>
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

      {/* Active Review Practice Panel */}
      {activeWord && practiceChoices.length > 0 && (
        <div className="card-storybook mb-7 animate-pop-in rounded-3xl border-violet-300 bg-violet-50/40 p-6">
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <VocabArt item={activeWord} size="md" />
            <div className="flex-1 text-center sm:text-left">
              <p className="text-xs font-bold text-violet-700">แบบทดสอบทบทวนด่วน</p>
              <div className="mt-1 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <h2 className="font-display text-3xl font-bold text-slate-900">
                  {activeWord.word}
                </h2>
                <button
                  type="button"
                  onClick={() => speakEnglish(activeWord.word)}
                  className="btn-adventure flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700"
                  aria-label="ฟังเสียงอ่าน"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-1 text-sm text-slate-600">{activeWord.exampleEn}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {practiceChoices.map((choice) => (
              <button
                key={choice}
                type="button"
                onClick={() => handleAnswer(choice)}
                className="btn-adventure rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-base font-bold text-slate-900 hover:border-violet-400 hover:bg-violet-50"
              >
                {choice}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* List of weak words */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {weakItems.map((item) => (
          <div key={item.id} className="card-storybook flex items-center gap-4 rounded-3xl p-4">
            <VocabArt item={item} size="sm" className="shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-xl font-bold text-slate-900">{item.word}</h3>
                <button
                  type="button"
                  onClick={() => speakEnglish(item.word)}
                  className="text-sky-600 hover:text-sky-800"
                  aria-label={`ฟังเสียงคำว่า ${item.word}`}
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
              <p className="text-sm font-semibold text-slate-700">{item.meaningTh}</p>
              <p className="truncate text-xs text-slate-500">{item.exampleEn}</p>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startQuickQuiz(item)}
                  className="btn-adventure inline-flex items-center gap-1 rounded-xl bg-violet-100 px-3 py-1.5 text-xs font-bold text-violet-800 hover:bg-violet-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  ทดสอบคำนี้
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playCorrectSound();
                    onMasterWord(item.id);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  จำได้แล้ว
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
