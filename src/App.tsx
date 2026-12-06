import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { updateWordMasteryRecord } from './core/wordScheduler';
import { evaluateUnlockedBadges } from './data/badges';
import { LEVELS } from './data/curriculum';
import { BadgesModal } from './pages/BadgesModal';
import { EndlessPage } from './pages/EndlessPage';
import { MapPage } from './pages/MapPage';
import { PracticePage } from './pages/PracticePage';
import { SettingsModal } from './pages/SettingsModal';
import {
  createDefaultProgress,
  loadUserProgress,
  saveUserProgress,
} from './services/storageService';
import { GradeNumber, LevelConfig, UserProgress, UserSettings } from './types';

export const App: React.FC = () => {
  const [progress, setProgress] = useState<UserProgress>(createDefaultProgress);
  const [loaded, setLoaded] = useState(false);
  const [activeLevelId, setActiveLevelId] = useState<string | null>(null);
  const [inEndlessMode, setInEndlessMode] = useState(false);
  const [showBadges, setShowBadges] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    loadUserProgress().then((data) => {
      setProgress(data);
      setLoaded(true);
    });
  }, []);

  const persist = useCallback((next: UserProgress) => {
    setProgress(next);
    saveUserProgress(next);
  }, []);

  const updateSettings = useCallback(
    (partial: Partial<UserSettings>) => {
      setProgress((prev) => {
        const next: UserProgress = {
          ...prev,
          settings: { ...prev.settings, ...partial },
        };
        saveUserProgress(next);
        return next;
      });
    },
    []
  );

  const handleToggleToneMode = useCallback(() => {
    updateSettings({
      toneMode: progress.settings.toneMode === 'relaxed' ? 'tone' : 'relaxed',
    });
  }, [progress.settings.toneMode, updateSettings]);

  const handleCompleteLevel = useCallback(
    (result: {
      levelId: string;
      stars: 1 | 2 | 3;
      accuracy: number;
      itemCount: number;
      wasToneMode: boolean;
    }): string[] => {
      const oldRec = progress.completedLevels[result.levelId];
      const nextRec = {
        stars: Math.max(oldRec?.stars ?? 0, result.stars),
        bestAccuracy: Math.max(oldRec?.bestAccuracy ?? 0, result.accuracy),
        completedCount: (oldRec?.completedCount ?? 0) + 1,
      };

      const draft: UserProgress = {
        ...progress,
        completedLevels: {
          ...progress.completedLevels,
          [result.levelId]: nextRec,
        },
        totalCorrectItems: progress.totalCorrectItems + result.itemCount,
        totalToneModeCompletions:
          progress.totalToneModeCompletions + (result.wasToneMode ? 1 : 0),
      };

      const updatedBadges = evaluateUnlockedBadges(draft);
      const prevBadgeSet = new Set(progress.unlockedBadges);
      const newlyUnlocked = updatedBadges.filter((id) => !prevBadgeSet.has(id));

      const finalProgress: UserProgress = {
        ...draft,
        unlockedBadges: updatedBadges,
      };

      persist(finalProgress);
      return newlyUnlocked;
    },
    [progress, persist]
  );

  const handleChangeEndlessGrades = useCallback(
    (grades: GradeNumber[]) => {
      const next: UserProgress = {
        ...progress,
        endlessGrades: grades,
      };
      persist(next);
    },
    [progress, persist]
  );

  const handleEndlessWordSolved = useCallback(
    (payload: {
      wordId: string;
      cleanSolve: boolean;
      currentSessionSolved: number;
    }): string[] => {
      const nextMastery = {
        ...progress.wordMastery,
        [payload.wordId]: updateWordMasteryRecord(
          progress.wordMastery[payload.wordId],
          payload.cleanSolve
        ),
      };

      const draft: UserProgress = {
        ...progress,
        totalCorrectItems: progress.totalCorrectItems + 1,
        bestEndlessScore: Math.max(progress.bestEndlessScore, payload.currentSessionSolved),
        wordMastery: nextMastery,
      };
      const updatedBadges = evaluateUnlockedBadges(draft);
      const prevBadgeSet = new Set(progress.unlockedBadges);
      const newlyUnlocked = updatedBadges.filter((id) => !prevBadgeSet.has(id));

      persist({
        ...draft,
        unlockedBadges: updatedBadges,
      });

      return newlyUnlocked;
    },
    [progress, persist]
  );

  const handleResetProgress = useCallback(() => {
    const fresh = createDefaultProgress();
    fresh.settings = { ...progress.settings };
    persist(fresh);
    setActiveLevelId(null);
    setInEndlessMode(false);
  }, [progress.settings, persist]);

  const totalStars = useMemo(
    () =>
      Object.values(progress.completedLevels).reduce((sum, rec) => sum + rec.stars, 0),
    [progress.completedLevels]
  );

  const activeLevel: LevelConfig | null = useMemo(
    () => LEVELS.find((l) => l.id === activeLevelId) ?? null,
    [activeLevelId]
  );

  const nextLevel: LevelConfig | null = useMemo(() => {
    if (!activeLevel) return null;
    return LEVELS.find((l) => l.order === activeLevel.order + 1) ?? null;
  }, [activeLevel]);

  if (!loaded) {
    return (
      <div className="app-shell" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: '#64748b' }}>🌟 小拼星加载中...</div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand-box">
          <div className="brand-logo">⭐</div>
          <div>
            <h1 className="brand-title">小拼星</h1>
            <p className="brand-sub">
              {inEndlessMode
                ? '♾️ 无尽拼词挑战 · 看词盲拼模式'
                : activeLevel
                  ? `第 ${activeLevel.order} 关 · ${activeLevel.title}`
                  : '5–7岁儿童拼音打字启蒙乐园'}
            </p>
          </div>
        </div>

        <div className="top-actions">
          <div className="pill-btn star-pill" title="已获得的星星总数">
            ⭐ {totalStars} / {LEVELS.length * 3}
          </div>
          <button
            type="button"
            className="pill-btn"
            onClick={() => setShowBadges(true)}
          >
            🏅 勋章 ({progress.unlockedBadges.length})
          </button>
          <button
            type="button"
            className="pill-btn"
            onClick={() => setShowSettings(true)}
          >
            ⚙️ 家长设置
          </button>
        </div>
      </header>

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {inEndlessMode ? (
          <EndlessPage
            selectedGrades={progress.endlessGrades}
            wordMastery={progress.wordMastery}
            bestScore={progress.bestEndlessScore}
            settings={progress.settings}
            onChangeGrades={handleChangeEndlessGrades}
            onWordSolved={handleEndlessWordSolved}
            onBackToMap={() => setInEndlessMode(false)}
          />
        ) : activeLevel ? (
          <PracticePage
            level={activeLevel}
            hasNextLevel={Boolean(nextLevel)}
            settings={progress.settings}
            onCompleteLevel={handleCompleteLevel}
            onBackToMap={() => setActiveLevelId(null)}
            onNextLevel={() => nextLevel && setActiveLevelId(nextLevel.id)}
          />
        ) : (
          <MapPage
            progress={progress}
            onSelectLevel={(lvl) => setActiveLevelId(lvl.id)}
            onStartEndless={(initialGrades) => {
              if (initialGrades && initialGrades.length > 0) {
                handleChangeEndlessGrades(initialGrades);
              }
              setActiveLevelId(null);
              setInEndlessMode(true);
            }}
            onToggleToneMode={handleToggleToneMode}
          />
        )}
      </main>

      {showBadges && (
        <BadgesModal
          unlockedBadgeIds={progress.unlockedBadges}
          onClose={() => setShowBadges(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={progress.settings}
          onUpdateSettings={updateSettings}
          onResetProgress={handleResetProgress}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
};
