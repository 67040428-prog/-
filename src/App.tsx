import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppView, PlacementResult, PlayerProfile, PlayerProgress, RewardEvent, WorldId } from './types';
import {
  clearProgress,
  createInitialProgress,
  getLevelInfo,
  getSmartRecommendation,
  loadProgress,
  saveProgress,
} from './utils/storage';
import { evaluateNewBadges } from './data/badges';
import { playFanfareSound } from './utils/audio';
import { WelcomePage } from './components/WelcomePage';
import { Header } from './components/Header';
import { ProfileSetup } from './components/ProfileSetup';
import { PlacementTest } from './components/PlacementTest';
import { WorldMap } from './components/WorldMap';
import { LearningMode } from './components/LearningMode';
import { MiniGameHub } from './components/MiniGameHub';
import { ReviewDeck } from './components/ReviewDeck';
import { Dashboard } from './components/Dashboard';
import { RewardToast } from './components/RewardToast';
import { GameResultPayload } from './components/games/WordMatchingGame';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [currentView, setCurrentView] = useState<AppView>('welcome');
  const [activeWorldId, setActiveWorldId] = useState<WorldId>(() => loadProgress().lastPlayedWorldId || 'animals');
  const [rewardToast, setRewardToast] = useState<RewardEvent | null>(null);

  // Persist every progress update to localStorage
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const showReward = useCallback((event: Omit<RewardEvent, 'id'>) => {
    setRewardToast({
      ...event,
      id: `${Date.now()}-${Math.random()}`,
    });
  }, []);

  const commitProgress = useCallback(
    (updater: (prev: PlayerProgress) => PlayerProgress, baseToast?: Omit<RewardEvent, 'id'>) => {
      setProgress((prev) => {
        const oldLevel = getLevelInfo(prev.xp).level;
        const draft = updater(prev);
        const newBadges = evaluateNewBadges(draft);
        const finalState: PlayerProgress =
          newBadges.length > 0
            ? {
                ...draft,
                unlockedBadgeIds: [...draft.unlockedBadgeIds, ...newBadges.map((b) => b.id)],
                xp: draft.xp + newBadges.length * 30,
                coins: draft.coins + newBadges.length * 20,
              }
            : draft;

        const newLevel = getLevelInfo(finalState.xp).level;
        const leveledUp = newLevel > oldLevel;

        if (leveledUp) {
          playFanfareSound();
          showReward({
            title: `เลื่อนระดับเป็น Lv.${newLevel}!`,
            subtitle:
              newBadges.length > 0
                ? `ปลดล็อกเหรียญตรา "${newBadges[0].title}" ด้วย!`
                : 'เก่งมากเลย ผจญภัยต่อไปกันเถอะ',
            xp: baseToast?.xp,
            coins: (baseToast?.coins || 0) + newBadges.length * 20,
            stars: baseToast?.stars,
            confetti: true,
          });
        } else if (newBadges.length > 0) {
          playFanfareSound();
          showReward({
            title: `ปลดล็อกเหรียญตรา: ${newBadges[0].title}`,
            subtitle: newBadges[0].descriptionTh,
            xp: (baseToast?.xp || 0) + newBadges.length * 30,
            coins: (baseToast?.coins || 0) + newBadges.length * 20,
            stars: baseToast?.stars,
            confetti: true,
          });
        } else if (baseToast) {
          showReward(baseToast);
        }

        return finalState;
      });
    },
    [showReward]
  );

  const recommendation = useMemo(() => getSmartRecommendation(progress), [progress]);

  const handleSaveProfile = (profile: PlayerProfile, goToPlacement: boolean) => {
    commitProgress((prev) => ({
      ...prev,
      profile,
      lastPlayedWorldId: profile.interests[0] || prev.lastPlayedWorldId,
    }));
    setActiveWorldId(profile.interests[0] || 'animals');
    setCurrentView(goToPlacement ? 'placement' : 'map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlacementComplete = (result: PlacementResult) => {
    commitProgress(
      (prev) => ({
        ...prev,
        placement: result,
        xp: prev.xp + 50,
        coins: prev.coins + 30,
        totalScore: prev.totalScore + result.score * 20,
      }),
      {
        title: `ประเมินระดับ: ${result.level}`,
        subtitle: `ตอบถูก ${result.score}/${result.total} ข้อ`,
        xp: 50,
        coins: 30,
        confetti: true,
      }
    );
  };

  const handleMarkLearned = (wordId: string, worldId: WorldId) => {
    commitProgress(
      (prev) => {
        const wp = prev.worlds[worldId];
        if (wp.learnedWordIds.includes(wordId)) return prev;
        return {
          ...prev,
          xp: prev.xp + 15,
          coins: prev.coins + 5,
          lastPlayedWorldId: worldId,
          worlds: {
            ...prev.worlds,
            [worldId]: {
              ...wp,
              learnedWordIds: [...wp.learnedWordIds, wordId],
            },
          },
        };
      },
      {
        title: 'เรียนรู้คำศัพท์ใหม่!',
        xp: 15,
        coins: 5,
      }
    );
  };

  const handleGameFinish = (result: GameResultPayload) => {
    const xpGain = result.correct * 12 + result.stars * 20;
    const coinGain = result.correct * 5 + result.stars * 10;

    commitProgress(
      (prev) => {
        const wp = prev.worlds[result.worldId];
        const newlyLearned = result.correctWordIds.filter(
          (id) => !wp.learnedWordIds.includes(id)
        );
        const updatedWeak = Array.from(
          new Set([
            ...prev.weakWordIds.filter((id) => !result.correctWordIds.includes(id)),
            ...result.missedWordIds,
          ])
        );

        return {
          ...prev,
          xp: prev.xp + xpGain,
          coins: prev.coins + coinGain,
          totalScore: prev.totalScore + result.score,
          bestStreak: Math.max(prev.bestStreak, result.bestStreak),
          gamesCompleted: prev.gamesCompleted + 1,
          lastPlayedWorldId: result.worldId,
          weakWordIds: updatedWeak,
          worlds: {
            ...prev.worlds,
            [result.worldId]: {
              ...wp,
              learnedWordIds: [...wp.learnedWordIds, ...newlyLearned],
              gamesPlayed: wp.gamesPlayed + 1,
              correctCount: wp.correctCount + result.correct,
              wrongCount: wp.wrongCount + result.wrong,
              bestScore: Math.max(wp.bestScore, result.score),
              stars: Math.max(wp.stars, result.stars),
            },
          },
        };
      },
      {
        title: 'จบภารกิจมินิเกม!',
        subtitle: `ตอบถูก ${result.correct} ข้อ · คะแนน +${result.score}`,
        xp: xpGain,
        coins: coinGain,
        stars: result.stars,
        confetti: result.stars >= 3,
      }
    );
  };

  const handleMasterWord = (wordId: string) => {
    commitProgress(
      (prev) => ({
        ...prev,
        xp: prev.xp + 20,
        coins: prev.coins + 8,
        weakWordIds: prev.weakWordIds.filter((id) => id !== wordId),
      }),
      {
        title: 'ทบทวนสำเร็จ!',
        xp: 20,
        coins: 8,
      }
    );
  };

  const handleResetAll = () => {
    clearProgress();
    setProgress(createInitialProgress());
    setActiveWorldId('animals');
    setCurrentView('welcome');
    setRewardToast(null);
  };

  const navigateTo = (view: AppView) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRecommendationAction = () => {
    if (recommendation.targetWorldId) {
      setActiveWorldId(recommendation.targetWorldId);
    }
    navigateTo(recommendation.targetView);
  };

  if (currentView === 'welcome') {
    return (
      <>
        <WelcomePage
          existingProfile={progress.profile}
          onStart={() => navigateTo('profile')}
          onContinue={() => navigateTo('map')}
        />
        <RewardToast reward={rewardToast} onDismiss={() => setRewardToast(null)} />
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f9ff]">
      <Header currentView={currentView} progress={progress} onNavigate={navigateTo} />

      <main className="flex-1">
        {currentView === 'profile' && (
          <ProfileSetup
            initialProfile={progress.profile}
            hasPlacement={Boolean(progress.placement)}
            onSave={handleSaveProfile}
            onResetAll={handleResetAll}
          />
        )}

        {currentView === 'placement' && (
          <PlacementTest
            existingResult={progress.placement}
            onComplete={handlePlacementComplete}
            onGoToMap={() => navigateTo('map')}
          />
        )}

        {currentView === 'map' && (
          <WorldMap
            progress={progress}
            recommendation={recommendation}
            onSelectWorldLearn={(worldId) => {
              setActiveWorldId(worldId);
              navigateTo('learn');
            }}
            onSelectWorldGame={(worldId) => {
              setActiveWorldId(worldId);
              navigateTo('games');
            }}
            onActionRecommendation={handleRecommendationAction}
          />
        )}

        {currentView === 'learn' && (
          <LearningMode
            worldId={activeWorldId}
            learnedWordIds={progress.worlds[activeWorldId].learnedWordIds}
            onMarkLearned={handleMarkLearned}
            onBackToMap={() => navigateTo('map')}
            onGoToGames={(worldId) => {
              setActiveWorldId(worldId);
              navigateTo('games');
            }}
          />
        )}

        {currentView === 'games' && (
          <MiniGameHub
            initialWorldId={activeWorldId}
            onSelectWorld={setActiveWorldId}
            onGameFinish={handleGameFinish}
          />
        )}

        {currentView === 'review' && (
          <ReviewDeck
            weakWordIds={progress.weakWordIds}
            onMasterWord={handleMasterWord}
            onGoToMap={() => navigateTo('map')}
          />
        )}

        {currentView === 'dashboard' && (
          <Dashboard
            progress={progress}
            recommendation={recommendation}
            onNavigate={navigateTo}
            onActionRecommendation={handleRecommendationAction}
            onOpenWorld={(worldId) => {
              setActiveWorldId(worldId);
              navigateTo('learn');
            }}
          />
        )}
      </main>

      <footer className="border-t border-sky-100 bg-white/80 py-5 text-center text-xs text-slate-500">
        English Adventure World · บันทึกความก้าวหน้าอัตโนมัติในเครื่องของคุณ
      </footer>

      <RewardToast reward={rewardToast} onDismiss={() => setRewardToast(null)} />
    </div>
  );
}
