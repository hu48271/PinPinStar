import React from 'react';
import { getGradeStats, getPoolStats } from '../core/wordScheduler';
import { ISLANDS, LEVELS } from '../data/curriculum';
import { ALL_VOCAB_ENTRIES, GRADE_METAS } from '../data/vocab';
import { GradeNumber, LevelConfig, UserProgress } from '../types';

interface MapPageProps {
  progress: UserProgress;
  onSelectLevel: (level: LevelConfig) => void;
  onStartEndless: (initialGrades?: GradeNumber[]) => void;
  onToggleToneMode: () => void;
}

export const MapPage: React.FC<MapPageProps> = ({
  progress,
  onSelectLevel,
  onStartEndless,
  onToggleToneMode,
}) => {
  const allStats = getPoolStats([1, 2, 3, 4, 5, 6], progress.wordMastery);
  const isLevelUnlocked = (level: LevelConfig): boolean => {
    if (progress.settings.unlockAllLevels || level.order === 1) return true;
    const prevLevel = LEVELS.find((l) => l.order === level.order - 1);
    return prevLevel ? Boolean(progress.completedLevels[prevLevel.id]) : true;
  };

  return (
    <div>
      <div className="mode-banner">
        <div className="mode-banner-left">
          <span>当前练习模式：</span>
          <span className={`mode-chip ${progress.settings.toneMode}`}>
            {progress.settings.toneMode === 'relaxed'
              ? '🌱 轻松模式（只打拼音字母，ü 按 V）'
              : '🎵 声调挑战（字母 + 数字键 1-4 标声调）'}
          </span>
        </div>
        <button type="button" className="pill-btn" onClick={onToggleToneMode}>
          🔄 一键切换模式
        </button>
      </div>

      <div className="endless-banner-card">
        <div className="endless-banner-top">
          <div className="endless-banner-info">
            <div className="endless-icon-box">♾️</div>
            <div>
              <h2 className="endless-title">
                小学分级无尽拼词
                <span className="endless-tag">无提示进阶 · {ALL_VOCAB_ENTRIES.length} 词</span>
              </h2>
              <p className="endless-desc">
                部编版小学 1–6 年级全套应学词库，智能优先复习错词与生词 · 已掌握{' '}
                <strong>{allStats.mastered}</strong> / {allStats.total} 词
              </p>
            </div>
          </div>
          <div className="endless-banner-right">
            <span className="endless-best-pill">🏆 最高 {progress.bestEndlessScore} 词</span>
            <button type="button" className="pill-btn primary" onClick={() => onStartEndless()}>
              🚀 开始挑战
            </button>
          </div>
        </div>

        <div className="map-grades-strip">
          {GRADE_METAS.map((meta) => {
            const st = getGradeStats(meta.grade, progress.wordMastery);
            const pct = st.total > 0 ? Math.round((st.mastered / st.total) * 100) : 0;
            return (
              <button
                key={meta.grade}
                type="button"
                className="map-grade-card"
                style={{ '--grade-color': meta.color } as React.CSSProperties}
                onClick={() => onStartEndless([meta.grade])}
                title={`点击直接进入${meta.label}无尽拼词`}
              >
                <div className="map-grade-head">
                  <span>
                    {meta.emoji} {meta.label}
                  </span>
                  <span className="map-grade-count">
                    {st.mastered}/{st.total}
                  </span>
                </div>
                <div className="map-grade-bar">
                  <div className="map-grade-fill" style={{ width: `${pct}%` }} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {ISLANDS.map((island) => {
        const islandLevels = LEVELS.filter((l) => l.islandId === island.id);
        return (
          <section key={island.id} className="island-section">
            <div className="island-header">
              <div
                className="island-badge"
                style={{ background: island.bgColor, color: island.accentColor }}
              >
                {island.emoji}
              </div>
              <div>
                <h2 className="island-title">{island.title}</h2>
                <p className="island-sub">{island.subtitle}</p>
              </div>
            </div>

            <div className="level-grid">
              {islandLevels.map((level) => {
                const unlocked = isLevelUnlocked(level);
                const record = progress.completedLevels[level.id];
                const stars = record?.stars ?? 0;

                return (
                  <button
                    key={level.id}
                    type="button"
                    disabled={!unlocked}
                    className={`level-card ${unlocked ? 'unlocked' : 'locked'}`}
                    style={{ '--island-accent': island.accentColor } as React.CSSProperties}
                    onClick={() => unlocked && onSelectLevel(level)}
                  >
                    <div className="level-card-top">
                      <span className="level-emoji">{unlocked ? level.emoji : '🔒'}</span>
                      <span className="level-num">第 {level.order} 关</span>
                    </div>
                    <div className="level-name">{level.title}</div>
                    <div className="level-sub">{level.subtitle}</div>
                    <div className="level-stars" aria-label={`获得 ${stars} 颗星`}>
                      {[1, 2, 3].map((n) => (
                        <span key={n} style={{ opacity: n <= stars ? 1 : 0.22 }}>
                          ⭐
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
};
