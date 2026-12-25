export type AppView =
  | 'welcome'
  | 'profile'
  | 'placement'
  | 'map'
  | 'learn'
  | 'games'
  | 'review'
  | 'dashboard';

export type WorldId =
  | 'animals'
  | 'food'
  | 'colors'
  | 'fruits'
  | 'school'
  | 'travel'
  | 'daily';

export type EnglishLevel = 'Beginner' | 'Elementary' | 'Intermediate' | 'Advanced';

export type MiniGameType = 'matching' | 'picture-quiz' | 'missing-word' | 'word-challenge';

export interface AvatarOption {
  id: string;
  name: string;
  titleTh: string;
  image: string;
  bgClass: string;
  accentColor: string;
}

export interface VocabItem {
  id: string;
  worldId: WorldId;
  word: string;
  phonetic: string;
  meaningTh: string;
  exampleEn: string;
  exampleBlank: string; // sentence with ___ placeholder
  exampleTh: string;
  visualEmoji: string;
  colorHex?: string; // used by Color Forest for vivid swatches
  accentBg: string; // tailwind bg gradient class for illustration frame
}

export interface WorldInfo {
  id: WorldId;
  name: string;
  nameTh: string;
  descriptionTh: string;
  recommendedLevel: EnglishLevel;
  mapX: number; // percentage on 16:9 world map
  mapY: number; // percentage on 16:9 world map
  primaryColor: string;
  surfaceClass: string;
  badgeColor: string;
  buttonClass: string;
  emoji: string;
}

export interface PlayerProfile {
  nickname: string;
  ageGroup: string;
  avatarId: string;
  interests: WorldId[];
  createdAt: string;
}

export interface PlacementResult {
  score: number;
  total: number;
  percentage: number;
  level: EnglishLevel;
  recommendationTh: string;
  completedAt: string;
  weakWorldIds: WorldId[];
}

export interface WorldProgress {
  learnedWordIds: string[];
  bestScore: number; // percentage 0..100
  stars: number; // 0..3
  gamesPlayed: number;
  correctCount: number;
  wrongCount: number;
}

export interface BadgeDef {
  id: string;
  title: string;
  descriptionTh: string;
  colorClass: string;
  iconName: 'star' | 'compass' | 'book' | 'trophy' | 'flame' | 'crown' | 'sparkles' | 'target';
}

export interface RewardEvent {
  id: string;
  title: string;
  subtitle?: string;
  xp?: number;
  coins?: number;
  stars?: number;
  confetti?: boolean;
}

export interface PlayerProgress {
  profile: PlayerProfile | null;
  placement: PlacementResult | null;
  xp: number;
  coins: number;
  totalScore: number;
  bestStreak: number;
  gamesCompleted: number;
  worlds: Record<WorldId, WorldProgress>;
  weakWordIds: string[]; // words answered incorrectly and not yet reviewed correctly
  unlockedBadgeIds: string[];
  lastPlayedWorldId: WorldId;
}

export interface SmartRecommendation {
  type: 'placement' | 'review' | 'continue' | 'explore' | 'master';
  titleTh: string;
  reasonTh: string;
  targetWorldId?: WorldId;
  actionLabelTh: string;
  targetView: AppView;
}
