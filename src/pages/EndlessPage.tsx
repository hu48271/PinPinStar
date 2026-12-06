import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TargetCard } from '../components/TargetCard';
import { VirtualKeyboard } from '../components/VirtualKeyboard';
import {
  buildExpectedSteps,
  calculateAccuracy,
  createInitialSession,
  getCurrentExpectedStep,
  PracticeSessionState,
  processKeyPress,
} from '../core/typingEngine';
import { getPoolStats, pickNextSmartWord } from '../core/wordScheduler';
import { BADGES } from '../data/badges';
import { normalizePhysicalKey } from '../data/keyboardLayout';
import { GRADE_METAS } from '../data/vocab';
import { audioService } from '../services/audioService';
import { GradeNumber, PracticeItem, UserSettings, WordMasteryRecord } from '../types';

interface EndlessPageProps {
  selectedGrades: GradeNumber[];
  wordMastery: Record<string, WordMasteryRecord>;
  bestScore: number;
  settings: UserSettings;
  onChangeGrades: (grades: GradeNumber[]) => void;
  onWordSolved: (payload: {
    wordId: string;
    cleanSolve: boolean;
    currentSessionSolved: number;
  }) => string[];
  onBackToMap: () => void;
}

const RECENT_HISTORY_LIMIT = 25;

export const EndlessPage: React.FC<EndlessPageProps> = ({
  selectedGrades,
  wordMastery,
  bestScore,
  settings,
  onChangeGrades,
  onWordSolved,
  onBackToMap,
}) => {
  const [onlyMistakes, setOnlyMistakes] = useState(false);

  const [currentWord, setCurrentWord] = useState<PracticeItem | null>(() =>
    pickNextSmartWord({
      grades: selectedGrades,
      wordMastery,
      recentIds: [],
      onlyMistakes: false,
    })
  );
  const recentIdsRef = useRef<string[]>(currentWord ? [currentWord.id] : []);
  const masteryRef = useRef(wordMastery);
  masteryRef.current = wordMastery;

  const [session, setSession] = useState<PracticeSessionState>(createInitialSession);
  const [solvedCount, setSolvedCount] = useState(0);
  const [wordStreak, setWordStreak] = useState(0);
  const [maxWordStreak, setMaxWordStreak] = useState(0);
  const [totalCorrectKeys, setTotalCorrectKeys] = useState(0);
  const [totalWrongKeys, setTotalWrongKeys] = useState(0);
  const [wordHadMistake, setWordHadMistake] = useState(false);
  const [usedPeekOnWord, setUsedPeekOnWord] = useState(false);

  const [cardFeedback, setCardFeedback] = useState<'idle' | 'wrong' | 'success'>('idle');
  const [pressedFeedback, setPressedFeedback] = useState<{ key: string; ok: boolean } | null>(null);
  const [peekActive, setPeekActive] = useState(false);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [sessionNewBadges, setSessionNewBadges] = useState<string[]>([]);

  const feedbackTimerRef = useRef<number | null>(null);
  const keyTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const poolStats = useMemo(
    () => getPoolStats(selectedGrades, wordMastery),
    [selectedGrades, wordMastery]
  );

  const pickFreshWord = useCallback(
    (grades: GradeNumber[], mistakesOnly: boolean, customMastery?: Record<string, WordMasteryRecord>) => {
      const next = pickNextSmartWord({
        grades,
        wordMastery: customMastery ?? masteryRef.current,
        recentIds: recentIdsRef.current,
        onlyMistakes: mistakesOnly,
      });
      if (next) {
        recentIdsRef.current = [
          ...recentIdsRef.current.slice(-(RECENT_HISTORY_LIMIT - 1)),
          next.id,
        ];
      }
      setCurrentWord(next);
      setSession(createInitialSession());
      setWordHadMistake(false);
      setUsedPeekOnWord(false);
      setPeekActive(false);
      setCardFeedback('idle');
      setIsAdvancing(false);
    },
    []
  );

  // When grade filter or mistake-only toggle changes, immediately draw a matching word
  const gradesKey = selectedGrades.join(',');
  const prevFilterRef = useRef(`${gradesKey}|${onlyMistakes}`);
  useEffect(() => {
    const nextKey = `${gradesKey}|${onlyMistakes}`;
    if (prevFilterRef.current !== nextKey) {
      prevFilterRef.current = nextKey;
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      pickFreshWord(selectedGrades, onlyMistakes);
    }
  }, [gradesKey, onlyMistakes, selectedGrades, pickFreshWord]);

  // Reset current word step if tone mode is toggled mid-word
  useEffect(() => {
    setSession(createInitialSession());
    setPeekActive(false);
  }, [settings.toneMode]);

  const currentItems = useMemo(() => (currentWord ? [currentWord] : []), [currentWord]);
  const currentSteps = useMemo(
    () => (currentWord ? buildExpectedSteps(currentWord, settings.toneMode) : []),
    [currentWord, settings.toneMode]
  );

  const expectedStep = getCurrentExpectedStep(currentItems, session, settings.toneMode);
  const expectedKey = expectedStep?.key ?? null;

  const speakCurrent = useCallback(() => {
    if (currentWord) {
      audioService.speak(currentWord.speechText, settings.speechEnabled, settings.speechRate);
    }
  }, [currentWord, settings.speechEnabled, settings.speechRate]);

  useEffect(() => {
    if (!showSummary && currentWord) {
      const timer = window.setTimeout(() => {
        speakCurrent();
      }, 180);
      return () => window.clearTimeout(timer);
    }
  }, [currentWord?.id, showSummary, speakCurrent, currentWord]);

  useEffect(() => {
    return () => {
      audioService.stopSpeech();
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (keyTimerRef.current) window.clearTimeout(keyTimerRef.current);
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const handleToggleGrade = (grade: GradeNumber) => {
    const exists = selectedGrades.includes(grade);
    if (exists && selectedGrades.length === 1) return; // keep at least 1 grade selected
    const next = exists
      ? selectedGrades.filter((g) => g !== grade)
      : [...selectedGrades, grade].sort((a, b) => a - b);
    onChangeGrades(next);
  };

  const handleLogicalKey = useCallback(
    (logicalKey: string) => {
      if (isAdvancing || showSummary || !currentWord) return;

      const result = processKeyPress(currentItems, session, logicalKey, settings.toneMode);

      if (keyTimerRef.current) window.clearTimeout(keyTimerRef.current);
      setPressedFeedback({ key: logicalKey, ok: result.outcome !== 'wrong' });
      keyTimerRef.current = window.setTimeout(() => setPressedFeedback(null), 200);

      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);

      if (result.outcome === 'wrong') {
        setSession(result.nextState);
        setTotalWrongKeys((n) => n + 1);
        setWordHadMistake(true);
        audioService.playKeyWrong(settings.soundEnabled);
        setCardFeedback('wrong');
        feedbackTimerRef.current = window.setTimeout(() => setCardFeedback('idle'), 380);
        return;
      }

      setSession(result.nextState);
      setTotalCorrectKeys((n) => n + 1);
      setPeekActive(false);

      if (result.outcome === 'correct-step') {
        audioService.playKeyCorrect(settings.soundEnabled);
        setCardFeedback('idle');
        return;
      }

      // Word completed!
      setIsAdvancing(true);
      setCardFeedback('success');
      audioService.playItemComplete(settings.soundEnabled);

      const cleanSolve = !wordHadMistake && !usedPeekOnWord;
      const nextSolved = solvedCount + 1;
      setSolvedCount(nextSolved);

      const nextStreak = cleanSolve ? wordStreak + 1 : 0;
      setWordStreak(nextStreak);
      setMaxWordStreak((prev) => Math.max(prev, nextStreak));

      const unlocked = onWordSolved({
        wordId: currentWord.id,
        cleanSolve,
        currentSessionSolved: nextSolved,
      });
      if (unlocked.length > 0) {
        setSessionNewBadges((prev) => Array.from(new Set([...prev, ...unlocked])));
      }

      // Optimistic mastery snapshot for immediate next-word scheduling
      const optimisticMastery: Record<string, WordMasteryRecord> = {
        ...masteryRef.current,
        [currentWord.id]: {
          mastered: cleanSolve,
          needsReview: !cleanSolve,
          correctCount: (masteryRef.current[currentWord.id]?.correctCount ?? 0) + (cleanSolve ? 1 : 0),
          wrongCount: (masteryRef.current[currentWord.id]?.wrongCount ?? 0) + (cleanSolve ? 0 : 1),
          lastPracticedAt: Date.now(),
        },
      };

      advanceTimerRef.current = window.setTimeout(() => {
        pickFreshWord(selectedGrades, onlyMistakes, optimisticMastery);
      }, 480);
    },
    [
      isAdvancing,
      showSummary,
      currentWord,
      currentItems,
      session,
      settings.toneMode,
      settings.soundEnabled,
      wordHadMistake,
      usedPeekOnWord,
      solvedCount,
      wordStreak,
      onWordSolved,
      pickFreshWord,
      selectedGrades,
      onlyMistakes,
    ]
  );

  const handleFinishRequest = useCallback(() => {
    if (solvedCount === 0) {
      onBackToMap();
    } else {
      audioService.playLevelComplete(settings.soundEnabled);
      setShowSummary(true);
    }
  }, [solvedCount, onBackToMap, settings.soundEnabled]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.code === 'Escape') {
        e.preventDefault();
        handleFinishRequest();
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
  }, [handleLogicalKey, speakCurrent, handleFinishRequest]);

  const accuracy = calculateAccuracy(totalCorrectKeys, totalWrongKeys);
  const displayBest = Math.max(bestScore, solvedCount);
  const masteryPct =
    poolStats.total > 0 ? Math.round((poolStats.mastered / poolStats.total) * 100) : 0;

  const handleRestart = () => {
    setSolvedCount(0);
    setWordStreak(0);
    setMaxWordStreak(0);
    setTotalCorrectKeys(0);
    setTotalWrongKeys(0);
    setSessionNewBadges([]);
    setShowSummary(false);
    pickFreshWord(selectedGrades, onlyMistakes);
  };

  return (
    <div className="practice-stage">
      {/* Top HUD */}
      <div className="endless-hud">
        <button type="button" className="pill-btn" onClick={handleFinishRequest}>
          🏁 {solvedCount > 0 ? '结束并结算' : '返回地图'}
        </button>

        <div className="endless-metrics">
          <span className="metric-chip accent">✅ 本局 {solvedCount} 词</span>
          {wordStreak >= 2 && <span className="streak-badge">🔥 连续独立拼对 {wordStreak} 词</span>}
          <span className="metric-chip record">🏆 最高 {displayBest} 词</span>
        </div>
      </div>

      {/* Grade Filter & Mastery Bar */}
      <div className="grade-filter-panel">
        <div className="grade-filter-row">
          <span className="grade-filter-label">📚 词库年级：</span>
          <div className="grade-pills-group">
            {GRADE_METAS.map((meta) => {
              const active = selectedGrades.includes(meta.grade);
              return (
                <button
                  key={meta.grade}
                  type="button"
                  className={`grade-chip ${active ? 'active' : ''}`}
                  style={{ '--grade-color': meta.color } as React.CSSProperties}
                  onClick={() => handleToggleGrade(meta.grade)}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>
          <div className="grade-presets">
            <button
              type="button"
              className="preset-btn"
              onClick={() => {
                setOnlyMistakes(false);
                onChangeGrades([1, 2]);
              }}
            >
              1–2年级
            </button>
            <button
              type="button"
              className="preset-btn"
              onClick={() => {
                setOnlyMistakes(false);
                onChangeGrades([1, 2, 3, 4, 5, 6]);
              }}
            >
              全小学
            </button>
            <button
              type="button"
              className={`preset-btn mistake-toggle ${onlyMistakes ? 'active' : ''}`}
              onClick={() => setOnlyMistakes((v) => !v)}
              title="只练习拼错或点过提示的词语"
            >
              📕 错词本 ({poolStats.mistakes})
            </button>
          </div>
        </div>

        <div className="mastery-bar-row">
          <div className="mastery-track">
            <div className="mastery-fill" style={{ width: `${masteryPct}%` }} />
          </div>
          <span className="mastery-text">
            已掌握 <strong>{poolStats.mastered}</strong> / {poolStats.total} 词 ({masteryPct}%) ·
            生词 {poolStats.unseen} · 错词 {poolStats.mistakes}
          </span>
        </div>
      </div>

      {currentWord ? (
        <>
          <TargetCard
            item={currentWord}
            steps={currentSteps}
            currentStepIndex={session.stepIndex}
            feedbackState={cardFeedback}
            onSpeak={speakCurrent}
            hideHints={true}
            revealCurrentStep={peekActive}
            onPeekHint={() => {
              setPeekActive(true);
              setUsedPeekOnWord(true);
            }}
          />

          <VirtualKeyboard
            targetKey={peekActive ? expectedKey : null}
            pressedFeedback={pressedFeedback}
            toneMode={settings.toneMode}
            onVirtualKeyPress={handleLogicalKey}
          />

          <div className="hand-guide-bar" style={{ justifyContent: 'center' }}>
            <span className="hand-instruction" style={{ fontSize: 13, color: '#64748b' }}>
              {peekActive
                ? '💡 已点亮当前按键！使用提示的词会记入错词本，下次优先巩固哦'
                : '🎯 智能出题：以未学新词为主（25 词内绝不重复），穿插巩固错词 · 独立拼对点亮「已掌握」'}
            </span>
          </div>
        </>
      ) : (
        <div className="target-card" style={{ padding: '42px 26px', gap: 14 }}>
          <div style={{ fontSize: 54 }}>🎉</div>
          <h3 style={{ margin: 0, fontSize: 22 }}>太棒了！当前年级的错词本已经清空啦</h3>
          <p style={{ margin: 0, color: '#64748b', fontSize: 14 }}>
            可以切换回正常模式继续学习新词，或者勾选更多年级挑战自己！
          </p>
          <button
            type="button"
            className="pill-btn primary"
            onClick={() => setOnlyMistakes(false)}
          >
            🚀 回到正常智能出题
          </button>
        </div>
      )}

      {showSummary && (
        <div className="modal-backdrop">
          <div className="modal-card celebrate-card">
            <div style={{ fontSize: 48 }}>🌪️</div>
            <h2 className="modal-title" style={{ marginTop: 6 }}>
              无尽拼词挑战结算
            </h2>
            <div className="celebrate-stats">
              <div className="stat-box">
                <div className="stat-val">{solvedCount}</div>
                <div className="stat-lbl">拼对词语</div>
              </div>
              <div className="stat-box">
                <div className="stat-val">{accuracy}%</div>
                <div className="stat-lbl">按键准确率</div>
              </div>
              <div className="stat-box">
                <div className="stat-val">{maxWordStreak}</div>
                <div className="stat-lbl">最长独立连词</div>
              </div>
            </div>

            {sessionNewBadges.length > 0 && (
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
                {sessionNewBadges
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
              <button type="button" className="pill-btn primary" onClick={handleRestart}>
                🚀 再来一局
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
