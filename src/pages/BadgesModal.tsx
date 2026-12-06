import React from 'react';
import { BADGES } from '../data/badges';

interface BadgesModalProps {
  unlockedBadgeIds: string[];
  onClose: () => void;
}

export const BadgesModal: React.FC<BadgesModalProps> = ({ unlockedBadgeIds, onClose }) => {
  const unlockedSet = new Set(unlockedBadgeIds);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            🏅 我的勋章墙 ({unlockedBadgeIds.length} / {BADGES.length})
          </h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="关闭">
            ✕
          </button>
        </div>

        <div className="badges-grid">
          {BADGES.map((badge) => {
            const unlocked = unlockedSet.has(badge.id);
            return (
              <div key={badge.id} className={`badge-item ${unlocked ? '' : 'locked'}`}>
                <div
                  className="badge-icon"
                  style={{ background: unlocked ? `${badge.color}28` : '#e2e8f0' }}
                >
                  {badge.emoji}
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15 }}>
                    {badge.title} {unlocked ? '✨' : ''}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 3 }}>
                    {badge.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
