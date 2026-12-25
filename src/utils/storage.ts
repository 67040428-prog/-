import {
  EnglishLevel,
  PlayerProgress,
  SmartRecommendation,
  WorldId,
  WorldProgress,
} from '../types';
import { getVocabByWorld, WORLDS } from '../data/worlds';

const STORAGE_KEY = 'english-adventure-world-save-v1';

function createEmptyWorldProgress(): WorldProgress {
  return {
    learnedWordIds: [],
    bestScore: 0,
    stars: 0,
    gamesPlayed: 0,
    correctCount: 0,
    wrongCount: 0,
  };
}

export function createInitialProgress(): PlayerProgress {
  const worlds = WORLDS.reduce((acc, w) => {
    acc[w.id] = createEmptyWorldProgress();
    return acc;
  }, {} as Record<WorldId, WorldProgress>);

  return {
    profile: null,
    placement: null,
    xp: 0,
    coins: 0,
    totalScore: 0,
    bestStreak: 0,
    gamesCompleted: 0,
    worlds,
    weakWordIds: [],
    unlockedBadgeIds: [],
    lastPlayedWorldId: 'animals',
  };
}

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const base = createInitialProgress();
    const mergedWorlds = { ...base.worlds };
    if (parsed.worlds) {
      for (const w of WORLDS) {
        if (parsed.worlds[w.id]) {
          mergedWorlds[w.id] = {
            ...createEmptyWorldProgress(),
            ...parsed.worlds[w.id],
          };
        }
      }
    }
    return {
      ...base,
      ...parsed,
      worlds: mergedWorlds,
      weakWordIds: Array.isArray(parsed.weakWordIds) ? parsed.weakWordIds : [],
      unlockedBadgeIds: Array.isArray(parsed.unlockedBadgeIds) ? parsed.unlockedBadgeIds : [],
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: PlayerProgress) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearProgress() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function getLevelInfo(xp: number) {
  const xpPerLevel = 150;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const currentXpInLevel = xp % xpPerLevel;
  const percent = Math.round((currentXpInLevel / xpPerLevel) * 100);
  const titles = [
    'นักผจญภัยฝึกหัด',
    'นักเดินทางตัวน้อย',
    'ผู้พิทักษ์คำศัพท์',
    'นักเวทภาษาอังกฤษ',
    'อัศวินแห่งความรู้',
    'จ้าวแห่งอาณาจักรคำศัพท์',
  ];
  const titleTh = titles[Math.min(level - 1, titles.length - 1)];
  return { level, currentXpInLevel, xpPerLevel, percent, titleTh };
}

export function evaluatePlacementLevel(percentage: number): {
  level: EnglishLevel;
  recommendationTh: string;
} {
  if (percentage >= 88) {
    return {
      level: 'Advanced',
      recommendationTh:
        'ยอดเยี่ยมมาก! คุณมีพื้นฐานภาษาอังกฤษแข็งแรง แนะนำให้ลองท้าทาย Travel World และ Daily Life City พร้อมโหมด Word Challenge เพื่อสะสมคอมโบ!',
    };
  }
  if (percentage >= 65) {
    return {
      level: 'Intermediate',
      recommendationTh:
        'เก่งมาก! คุณเข้าใจคำศัพท์และประโยคพื้นฐานได้ดี แนะนำให้เริ่มจาก School Town หรือ Fruit Island เพื่อเพิ่มความแม่นยำในการใช้ประโยค',
    };
  }
  if (percentage >= 40) {
    return {
      level: 'Elementary',
      recommendationTh:
        'เริ่มต้นได้ดีเลย! แนะนำให้เก็บคำศัพท์ใน Food Paradise และ Color Forest ควบคู่กับมินิเกม Word Matching เพื่อให้จำคำศัพท์ได้แม่นขึ้น',
    };
  }
  return {
    level: 'Beginner',
    recommendationTh:
      'ยินดีต้อนรับสู่โลกแห่งการเรียนรู้! แนะนำให้เริ่มผจญภัยที่ Animal Kingdom กดฟังเสียงอ่านทีละคำ แล้วลองเล่น Picture Quiz สนุก ๆ ได้เลย',
  };
}

export function getTotalLearnedWords(progress: PlayerProgress): number {
  return Object.values(progress.worlds).reduce((sum, w) => sum + w.learnedWordIds.length, 0);
}

export function getTotalStars(progress: PlayerProgress): number {
  return Object.values(progress.worlds).reduce((sum, w) => sum + w.stars, 0);
}

export function getCompletedWorldsCount(progress: PlayerProgress): number {
  return WORLDS.filter((w) => {
    const wp = progress.worlds[w.id];
    const total = getVocabByWorld(w.id).length;
    return wp.stars >= 2 || wp.learnedWordIds.length >= total;
  }).length;
}

export function getSmartRecommendation(progress: PlayerProgress): SmartRecommendation {
  // 1. If user hasn't taken placement test yet
  if (!progress.placement) {
    return {
      type: 'placement',
      titleTh: 'ทำแบบทดสอบวัดระดับก่อนออกผจญภัย',
      reasonTh: 'ระบบจะช่วยวิเคราะห์พื้นฐานและแนะนำโลกที่เหมาะกับคุณที่สุด',
      actionLabelTh: 'เริ่มทดสอบวัดระดับ',
      targetView: 'placement',
    };
  }

  // 2. If there are weak words queued for review (priority when >= 3 or accuracy low)
  if (progress.weakWordIds.length >= 2) {
    return {
      type: 'review',
      titleTh: `ทบทวนคำศัพท์ที่ยังจำไม่แม่น (${progress.weakWordIds.length} คำ)`,
      reasonTh: 'พบคำศัพท์ที่ตอบผิดจากการเล่นครั้งก่อน มาทบทวนให้มั่นใจก่อนลุยด่านใหม่กันเถอะ!',
      actionLabelTh: 'เริ่มทบทวนคำศัพท์',
      targetView: 'review',
    };
  }

  // 3. Check if any played world has low accuracy (<70%)
  const strugglingWorld = WORLDS.find((w) => {
    const wp = progress.worlds[w.id];
    const totalAttempts = wp.correctCount + wp.wrongCount;
    return totalAttempts >= 3 && wp.correctCount / totalAttempts < 0.7;
  });

  if (strugglingWorld) {
    return {
      type: 'review',
      titleTh: `กลับไปทบทวน ${strugglingWorld.name}`,
      reasonTh: `คะแนนความแม่นยำใน ${strugglingWorld.nameTh} ยังต่ำกว่า 70% แนะนำให้อ่านการ์ดคำศัพท์อีกสักรอบก่อนเล่นเกม`,
      targetWorldId: strugglingWorld.id,
      actionLabelTh: 'ทบทวนด่านนี้',
      targetView: 'learn',
    };
  }

  // 4. Prioritize weak worlds from placement test or user's interests that aren't completed yet
  const priorityIds = [
    ...(progress.placement.weakWorldIds || []),
    ...(progress.profile?.interests || []),
  ];
  const uncompletedPriority = WORLDS.find(
    (w) =>
      priorityIds.includes(w.id) &&
      progress.worlds[w.id].stars < 3
  );
  if (uncompletedPriority) {
    const wp = progress.worlds[uncompletedPriority.id];
    const learnedCount = wp.learnedWordIds.length;
    return {
      type: 'continue',
      titleTh: `ภารกิจแนะนำ: ${uncompletedPriority.name}`,
      reasonTh:
        learnedCount === 0
          ? `ตรงกับความสนใจและระดับ ${progress.placement.level} ของคุณ`
          : `คุณเรียนไปแล้ว ${learnedCount} คำ ใน${uncompletedPriority.nameTh} มาเก็บให้ครบ 3 ดาวกัน!`,
      targetWorldId: uncompletedPriority.id,
      actionLabelTh: learnedCount >= 4 ? 'เล่นมินิเกมเก็บดาว' : 'เข้าไปเรียนรู้',
      targetView: learnedCount >= 4 ? 'games' : 'learn',
    };
  }

  // 5. Next uncompleted world
  const nextWorld = WORLDS.find((w) => progress.worlds[w.id].stars < 3);
  if (nextWorld) {
    return {
      type: 'explore',
      titleTh: `สำรวจด่านต่อไป: ${nextWorld.name}`,
      reasonTh: `ยังมีดาวรอให้คุณสะสมใน ${nextWorld.nameTh}`,
      targetWorldId: nextWorld.id,
      actionLabelTh: 'ออกเดินทางสู่ด่านนี้',
      targetView: 'learn',
    };
  }

  return {
    type: 'master',
    titleTh: 'คุณคือผู้พิชิตครบทั้ง 7 อาณาจักร!',
    reasonTh: 'ลองเล่น Word Challenge เพื่อทำลายสถิติคะแนนสูงสุดและรักษาคอมโบของคุณ',
    targetWorldId: progress.lastPlayedWorldId,
    actionLabelTh: 'เล่น Word Challenge',
    targetView: 'games',
  };
}
