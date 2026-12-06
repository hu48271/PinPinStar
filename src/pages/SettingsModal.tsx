import React, { useState } from 'react';
import { LEVELS } from '../data/curriculum';
import { UserSettings } from '../types';

interface SettingsModalProps {
  settings: UserSettings;
  onUpdateSettings: (partial: Partial<UserSettings>) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">⚙️ 家长设置</h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="关闭">
            ✕
          </button>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">拼音声调输入模式</div>
            <div className="setting-desc">轻松模式只需打字母；声调挑战需按数字键 1-4</div>
          </div>
          <div className="segmented">
            <button
              type="button"
              className={settings.toneMode === 'relaxed' ? 'active' : ''}
              onClick={() => onUpdateSettings({ toneMode: 'relaxed' })}
            >
              轻松模式
            </button>
            <button
              type="button"
              className={settings.toneMode === 'tone' ? 'active' : ''}
              onClick={() => onUpdateSettings({ toneMode: 'tone' })}
            >
              声调挑战
            </button>
          </div>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">中文语音朗读</div>
            <div className="setting-desc">出题时自动读出声母、韵母和汉字</div>
          </div>
          <button
            type="button"
            className={`toggle-btn ${settings.speechEnabled ? 'on' : ''}`}
            onClick={() => onUpdateSettings({ speechEnabled: !settings.speechEnabled })}
            aria-label="切换语音朗读"
          >
            <span className="toggle-knob" />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">朗读语速</div>
            <div className="setting-desc">低龄启蒙推荐适中偏慢，发音更清晰</div>
          </div>
          <div className="segmented">
            {[
              { label: '慢速', val: 0.7 },
              { label: '适中', val: 0.85 },
              { label: '正常', val: 1.0 },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                className={Math.abs(settings.speechRate - opt.val) < 0.05 ? 'active' : ''}
                onClick={() => onUpdateSettings({ speechRate: opt.val })}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">按键与过关音效</div>
            <div className="setting-desc">柔和木琴按键音与欢快过关提示音</div>
          </div>
          <button
            type="button"
            className={`toggle-btn ${settings.soundEnabled ? 'on' : ''}`}
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            aria-label="切换音效"
          >
            <span className="toggle-knob" />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">全关卡自由模式</div>
            <div className="setting-desc">开启后可跳过顺序限制，任意选择全部 {LEVELS.length} 个关卡</div>
          </div>
          <button
            type="button"
            className={`toggle-btn ${settings.unlockAllLevels ? 'on' : ''}`}
            onClick={() => onUpdateSettings({ unlockAllLevels: !settings.unlockAllLevels })}
            aria-label="切换全关卡解锁"
          >
            <span className="toggle-knob" />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <div className="setting-label">重置学习进度</div>
            <div className="setting-desc">清空所有星星、关卡进度和勋章重新开始</div>
          </div>
          {!confirmReset ? (
            <button
              type="button"
              className="pill-btn"
              style={{ color: '#dc2626', borderColor: '#fecaca' }}
              onClick={() => setConfirmReset(true)}
            >
              清空进度
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="pill-btn"
                onClick={() => setConfirmReset(false)}
              >
                取消
              </button>
              <button
                type="button"
                className="pill-btn"
                style={{ background: '#ef4444', color: '#fff', borderColor: 'transparent' }}
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
              >
                确认清空
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
