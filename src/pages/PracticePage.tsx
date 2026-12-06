import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HandGuide } from '../components/HandGuide';
import { TargetCard } from '../components/TargetCard';
import { VirtualKeyboard } from '../components/VirtualKeyboard';
import {
  buildExpectedSteps,
  calculateAccuracy,
  calculateStars,
  createInitialSession,
  getCurrentExpectedStep,
  PracticeSessionState,
  processKeyPress,
} from '../core/typingEngine';
import { BADGES } from '../data/badges';
import { normalizePhysicalKey } from '../data/keyboardLayout';
import { audioService } from '../services/audioService';
import { LevelConfig, UserSettings } from '../types';

interface PracticePageProps {
  level: LevelConfig;
  hasNextLevel: boolean;
  settings: UserSettings;
  onCompleteLevel: (result: {
    levelId: string;
    stars: 1 | 2 | 3;
    accuracy: number;
    itemCount: number;
    wasToneMode: boolean;
  }) => string[];
  onBackToMap: () => void;
  onNextLevel: () => void;
}

export const PracticePage: React.FC<PracticePageProps> = ({
  level,
  hasNextLevel,
  settings,
  onCompleteLevel,
  onBackToMap,
  onNextLevel,
}) => {
  const [session, setSession] = useState<PracticeSessionState>(createInitialSession);
  const [cardFeedback, setCardFeedback] = useState<'idle' | 'wrong' | 'success'>('idle');
  const [pressedFeedback, setPressedFeedback] = useState<{ key: string; ok: boolean } | null>(null);
  const [newlyUnlockedBadges, setNewlyUnlockedBadges] = useState<string[]>([]);

  const feedbackTimerRef = useRef<number | null>(null);
  const keyTimerRef = useRef<number | null>(null);

  // Reset session whenever level changes
  useEffect(() => {
    setSession(createInitialSession());
    setCardFeedback('idle');
    setPressedFeedback(null);
    setNewlyUnlockedBadges([]);
  }, [level.id]);

  // If user switches tone mode mid-level, reset current step cleanly
  useEffect(() => {
    setSession((prev) => ({ ...prev, stepIndex: 0 }));
  }, [settings.toneMode]);

  const currentItem = level.items[session.itemIndex];
  const currentSteps = useMemo(
    () => (currentItem ? buildExpectedSteps(currentItem, settings.toneMode) : []),
    [currentItem, settings.toneMode]
  );

  const expectedStep = getCurrentExpectedStep(level.items, session, settings.toneMode);
  const targetKey = expectedStep?.key ?? null;

  const speakCurrent = useCallback(() => {
    if (currentItem) {
      audioService.speak(currentItem.speechText, settings.speechEnabled, settings.speechRate);
    }
  }, [currentItem, settings.speechEnabled, settings.speechRate]);

  // Auto-speak when item changes
  useEffect(() => {
    if (!session.completed && currentItem) {
      const timer = window.setTimeout(() => {
        speakCurrent();
      }, 180);
      return () => window.clearTimeout(timer);
    }
  }, [session.itemIndex, session.completed, currentItem, speakCurrent]);

  useEffect(() => {
    return () => {
      audioService.stopSpeech();
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (keyTimerRef.current) window.clearTimeout(keyTimerRef.current);
    };
  }, []);

  const handleLogicalKey = useCallback(
    (logicalKey: string) => {
      if (session.completed) return;

      const result = processKeyPress(level.items, session, logicalKey, settings.toneMode);
      setSession(result.nextState);

      if (keyTimerRef.current) window.clearTimeout(keyTimerRef.current);
      setPressedFeedback({ key: logicalKey, ok: result.outcome !== 'wrong' });
      keyTimerRef.current = window.setTimeout(() => setPressedFeedback(null), 200);

      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);

      if (result.outcome === 'wrong') {
        audioService.playKeyWrong(settings.soundEnabled);
        setCardFeedback('wrong');
        feedbackTimerRef.current = window.setTimeout(() => setCardFeedback('idle'), 380);
      } else if (result.outcome === 'correct-step') {
        audioService.playKeyCorrect(settings.soundEnabled);
        setCardFeedback('idle');
      } else if (result.outcome === 'item-complete') {
        audioService.playItemComplete(settings.soundEnabled);
        setCardFeedback('success');
        feedbackTimerRef.current = window.setTimeout(() => setCardFeedback('idle'), 320);
      } else if (result.outcome === 'level-complete') {
        audioService.playLevelComplete(settings.soundEnabled);
        setCardFeedback('success');
        const accuracy = calculateAccuracy(
          result.nextState.correctPresses,
          result.nextState.wrongPresses
        );
        const stars = calculateStars(accuracy);
        const unlocked = onCompleteLevel({
          levelId: level.id,
          stars,
          accuracy,
          itemCount: level.items.length,
          wasToneMode: settings.toneMode === 'tone',
        });
        setNewlyUnlockedBadges(unlocked);
      }
    },
    [level, session, settings.toneMode, settings.soundEnabled, onCompleteLevel]
  );

  // Global physical key listener (immune to Chinese IME)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.code === 'Escape') {
        e.preventDefault();
        onBackToMap();
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        speakCurrent();
        return;
      }

      const logical = normalizePhysicalKey(e.code, e.key);
      if (logical) {
        e.preventDefault();
        handleLogicalKey(logical);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleLogicalKey, speakCurrent, onBackToMap]);

  const progressPercent = session.completed
    ? 100
    : Math.round((session.itemIndex / level.items.length) * 100);

  const accuracy = calculateAccuracy(session.correctPresses, session.wrongPresses);
  const earnedStars = calculateStars(accuracy);

  const handleReplay = () => {
    setSession(createInitialSession());
    setCardFeedback('idle');
    setNewlyUnlockedBadges([]);
  };

  return (
    <div className="practice-stage">
      <div className="progress-row">
        <button type="button" className="pill-btn" onClick={onBackToMap}>
          ⬅️ 返回地图
        </button>
        <div className="progress-track" aria-label="本关进度">
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>
        <span className="progress-label">
          {Math.min(session.itemIndex + (session.completed ? 1 : 0), level.items.length)} /{' '}
          {level.items.length}
        </span>
        {session.streak >= 3 && (
          <span className="streak-badge">🔥 {session.streak} 连击!</span>
        )}
      </div>

      {currentItem && (
        <TargetCard
          item={currentItem}
          steps={currentSteps}
          currentStepIndex={session.stepIndex}
          feedbackState={cardFeedback}
          onSpeak={speakCurrent}
        />
      )}

      <VirtualKeyboard
        targetKey={targetKey}
        pressedFeedback={pressedFeedback}
        toneMode={settings.toneMode}
        onVirtualKeyPress={handleLogicalKey}
      />

      <HandGuide targetKey={targetKey} />

      {session.completed && (
        <div className="modal-backdrop">
          <div className="modal-card celebrate-card">
            <div style={{ fontSize: 48 }}>🎉</div>
            <h2 className="modal-title" style={{ marginTop: 6 }}>
              太棒啦！通关「{level.title}」
            </h2>
            <div className="celebrate-stars">
              {[1, 2, 3].map((n) => (
                <span key={n} style={{ opacity: n <= earnedStars ? 1 : 0.2 }}>
                  ⭐
                </span>
              ))}
            </div>
            <div className="celebrate-stats">
              <div className="stat-box">
                <div className="stat-val">{accuracy}%</div>
                <div className="stat-lbl">准确率</div>
              </div>
              <div className="stat-box">
                <div className="stat-val">{session.maxStreak}</div>
                <div className="stat-lbl">最高连击</div>
              </div>
            </div>

            {newlyUnlockedBadges.length > 0 && (
              <div
                style={{
                  background: '#fef9c3',
                  borderRadius: 16,
                  padding: '10px 14px',
                  marginBottom: 16,
                  color: '#854d0e',
                  fontWeight: 700,
                }}
              >
                🏅 获得新勋章：
                {newlyUnlockedBadges
                  .map((id) => {
                    const b = BADGES.find((x) => x.id === id);
                    return b ? `${b.emoji} ${b.title}` : id;
                  })
                  .join('、')}
              </div>
            )}

            <div className="celebrate-actions">
              <button type="button" className="pill-btn" onClick={onBackToMap}>
                🗺️ 回地图
              </button>
              <button type="button" className="pill-btn" onClick={handleReplay}>
                🔁 再练一次
              </button>
              {hasNextLevel && (
                <button type="button" className="pill-btn primary" onClick={onNextLevel}>
                  下一关 ➡️
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
