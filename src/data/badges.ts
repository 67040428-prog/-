import { BadgeDef, PlayerProgress } from '../types';
import { VOCABULARY, WORLDS } from './worlds';

export const BADGES: BadgeDef[] = [
  {
    id: 'first-step',
    title: 'First Step',
    descriptionTh: 'เรียนรู้คำศัพท์คำแรกสำเร็จ',
    colorClass: 'from-sky-400 to-blue-500',
    iconName: 'compass',
  },
  {
    id: 'placement-star',
    title: 'Brave Tester',
    descriptionTh: 'ทำแบบทดสอบวัดระดับภาษาอังกฤษสำเร็จ',
    colorClass: 'from-violet-400 to-purple-600',
    iconName: 'sparkles',
  },
  {
    id: 'word-collector',
    title: 'Word Collector',
    descriptionTh: 'เรียนรู้คำศัพท์ครบ 10 คำ',
    colorClass: 'from-emerald-400 to-teal-500',
    iconName: 'book',
  },
  {
    id: 'vocab-hero',
    title: 'Vocab Hero',
    descriptionTh: 'เรียนรู้คำศัพท์ครบ 25 คำ',
    colorClass: 'from-amber-400 to-orange-500',
    iconName: 'star',
  },
  {
    id: 'game-starter',
    title: 'Quest Winner',
    descriptionTh: 'เล่นมินิเกมจบครบ 3 รอบ',
    colorClass: 'from-pink-400 to-rose-500',
    iconName: 'target',
  },
  {
    id: 'streak-master',
    title: 'Hot Streak',
    descriptionTh: 'ตอบถูกต่อเนื่อง 5 ข้อในมินิเกม',
    colorClass: 'from-orange-400 to-red-500',
    iconName: 'flame',
  },
  {
    id: 'world-champion',
    title: 'World Champion',
    descriptionTh: 'ได้รับครบ 3 ดาวในโลกใดก็ได้',
    colorClass: 'from-yellow-400 to-amber-500',
    iconName: 'trophy',
  },
  {
    id: 'grand-explorer',
    title: 'Grand Explorer',
    descriptionTh: 'เรียนรู้ครบทุกโลกทั้ง 7 อาณาจักร',
    colorClass: 'from-indigo-400 to-violet-600',
    iconName: 'crown',
  },
];

export function evaluateNewBadges(progress: PlayerProgress): BadgeDef[] {
  const totalLearned = Object.values(progress.worlds).reduce(
    (sum, w) => sum + w.learnedWordIds.length,
    0
  );
  const hasThreeStars = Object.values(progress.worlds).some((w) => w.stars >= 3);
  const completedAllWorlds = WORLDS.every(
    (world) => progress.worlds[world.id].learnedWordIds.length >= 6 || progress.worlds[world.id].stars >= 2
  );

  const checks: Record<string, boolean> = {
    'first-step': totalLearned >= 1,
    'placement-star': progress.placement !== null,
    'word-collector': totalLearned >= 10,
    'vocab-hero': totalLearned >= Math.min(25, VOCABULARY.length),
    'game-starter': progress.gamesCompleted >= 3,
    'streak-master': progress.bestStreak >= 5,
    'world-champion': hasThreeStars,
    'grand-explorer': completedAllWorlds,
  };

  return BADGES.filter((b) => checks[b.id] && !progress.unlockedBadgeIds.includes(b.id));
}
