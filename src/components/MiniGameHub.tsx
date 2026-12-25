import React, { useState } from 'react';
import { ArrowLeft, Grid2x2, Image, PenLine, Zap } from 'lucide-react';
import { WORLDS } from '../data/worlds';
import { MiniGameType, WorldId } from '../types';
import { playClickSound } from '../utils/audio';
import { GameResultPayload, WordMatchingGame } from './games/WordMatchingGame';
import { PictureQuizGame } from './games/PictureQuizGame';
import { MissingWordGame } from './games/MissingWordGame';
import { WordChallengeGame } from './games/WordChallengeGame';

interface MiniGameHubProps {
  initialWorldId: WorldId;
  onSelectWorld: (worldId: WorldId) => void;
  onGameFinish: (result: GameResultPayload) => void;
}

const GAME_MODES: {
  id: MiniGameType;
  title: string;
  descTh: string;
  rewardTh: string;
  buttonClass: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'matching',
    title: 'Word Matching',
    descTh: 'จับคู่คำศัพท์ภาษาอังกฤษกับรูปภาพการ์ตูนให้ครบทั้ง 6 คู่',
    rewardTh: 'สูงสุด +210 คะแนน',
    buttonClass: 'btn-primary-mint',
    icon: Grid2x2,
  },
  {
    id: 'picture-quiz',
    title: 'Picture Quiz',
    descTh: 'ฟังเสียงอ่านแล้วเลือกภาพให้ตรงกับคำศัพท์ที่กำหนด',
    rewardTh: 'สูงสุด +240 คะแนน',
    buttonClass: 'btn-primary-blue',
    icon: Image,
  },
  {
    id: 'missing-word',
    title: 'Missing Word',
    descTh: 'เติมคำศัพท์ภาษาอังกฤษที่หายไปในประโยคให้สมบูรณ์',
    rewardTh: 'สูงสุด +280 คะแนน',
    buttonClass: 'btn-primary-violet',
    icon: PenLine,
  },
  {
    id: 'word-challenge',
    title: 'Word Challenge',
    descTh: 'ท้าทายความไวสลับแปลไทย–อังกฤษ สะสมคอมโบบวกโบนัส!',
    rewardTh: 'สูงสุด +470 คะแนน',
    buttonClass: 'btn-primary-amber',
    icon: Zap,
  },
];

export const MiniGameHub: React.FC<MiniGameHubProps> = ({
  initialWorldId,
  onSelectWorld,
  onGameFinish,
}) => {
  const [activeGame, setActiveGame] = useState<MiniGameType | null>(null);
  const [worldId, setWorldId] = useState<WorldId>(initialWorldId);

  const handleWorldChange = (id: WorldId) => {
    playClickSound();
    setWorldId(id);
    onSelectWorld(id);
  };

  if (activeGame) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
        <button
          type="button"
          onClick={() => {
            playClickSound();
            setActiveGame(null);
          }}
          className="btn-adventure mb-5 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>กลับไปเลือกมินิเกม</span>
        </button>

        {activeGame === 'matching' && (
          <WordMatchingGame
            worldId={worldId}
            onFinish={onGameFinish}
            onBack={() => setActiveGame(null)}
          />
        )}
        {activeGame === 'picture-quiz' && (
          <PictureQuizGame
            worldId={worldId}
            onFinish={onGameFinish}
            onBack={() => setActiveGame(null)}
          />
        )}
        {activeGame === 'missing-word' && (
          <MissingWordGame
            worldId={worldId}
            onFinish={onGameFinish}
            onBack={() => setActiveGame(null)}
          />
        )}
        {activeGame === 'word-challenge' && (
          <WordChallengeGame
            worldId={worldId}
            onFinish={onGameFinish}
            onBack={() => setActiveGame(null)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          ลานมินิเกมและภารกิจ
        </h1>
        <p className="mt-1 text-sm text-slate-600 sm:text-base">
          เลือกโลกคำศัพท์ที่ต้องการฝึก แล้วสนุกกับมินิเกมทั้ง 4 รูปแบบเพื่อสะสม XP เหรียญ และดาว
        </p>
      </div>

      {/* World Selector Bar */}
      <div className="mb-7 flex flex-wrap gap-2">
        {WORLDS.map((w) => {
          const active = w.id === worldId;
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => handleWorldChange(w.id)}
              className={`btn-adventure inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2 text-sm font-bold transition-colors ${
                active
                  ? 'border-sky-500 bg-sky-100 text-sky-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300'
              }`}
            >
              <span>{w.emoji}</span>
              <span>{w.name}</span>
            </button>
          );
        })}
      </div>

      {/* 4 Mini-Game Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {GAME_MODES.map((game) => {
          const Icon = game.icon;
          return (
            <div
              key={game.id}
              className="card-storybook flex flex-col justify-between rounded-3xl p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-700 border border-sky-100">
                    <Icon className="h-7 w-7" />
                  </div>
                  <span className="text-xs font-bold text-amber-700">{game.rewardTh}</span>
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold text-slate-900">
                  {game.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{game.descTh}</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setActiveGame(game.id);
                }}
                className={`btn-adventure ${game.buttonClass} mt-6 w-full rounded-2xl px-6 py-3.5 font-display text-base font-bold ${
                  game.id === 'word-challenge' ? 'text-slate-900' : 'text-white'
                }`}
              >
                เริ่มเล่น {game.title}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
