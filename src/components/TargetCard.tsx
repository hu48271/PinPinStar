import React from 'react';
import { ExpectedStep } from '../core/typingEngine';
import { PracticeItem } from '../types';

interface TargetCardProps {
  item: PracticeItem;
  steps: ExpectedStep[];
  currentStepIndex: number;
  feedbackState: 'idle' | 'wrong' | 'success';
  onSpeak: () => void;
  /** When true, hides pinyin reference and un-typed letter hints (blind spelling challenge) */
  hideHints?: boolean;
  /** When hideHints is true, optionally reveals only the current step after clicking peek */
  revealCurrentStep?: boolean;
  onPeekHint?: () => void;
}

const TONE_LABELS: Record<string, string> = {
  '1': '1ˉ',
  '2': '2ˊ',
  '3': '3ˇ',
  '4': '4ˋ',
};

export const TargetCard: React.FC<TargetCardProps> = ({
  item,
  steps,
  currentStepIndex,
  feedbackState,
  onSpeak,
  hideHints = false,
  revealCurrentStep = false,
  onPeekHint,
}) => {
  const cardClass = [
    'target-card',
    feedbackState === 'wrong' ? 'wobble' : '',
    feedbackState === 'success' ? 'success' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const showPinyinRef = !hideHints || feedbackState === 'success';
  const showItemHint = item.hint && (!hideHints || revealCurrentStep);

  return (
    <div className={cardClass}>
      <div className="target-top-row">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {item.grade && (
            <span className="grade-source-pill">
              📘 {item.grade}年级{item.semester ?? ''}
            </span>
          )}
          {hideHints && <span className="blind-mode-pill">🎯 无提示挑战</span>}
          {showItemHint && <span className="target-hint-pill">💡 {item.hint}</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {hideHints && onPeekHint && (
            <button
              type="button"
              className="peek-btn"
              onClick={onPeekHint}
              title="实在想不起来时，可以偷看当前这一个字母"
            >
              💡 提示一下
            </button>
          )}
          <button type="button" className="speak-btn" onClick={onSpeak} title="空格键也可以再听一遍">
            🔊 再听一遍 (空格)
          </button>
        </div>
      </div>

      <div className="target-main">
        {item.emoji && <span className="target-emoji">{item.emoji}</span>}
        <span
          className={`target-char ${item.display.length >= 4 ? 'long-word' : ''}`}
        >
          {item.display}
        </span>
      </div>

      <div
        className={`target-pinyin-ref ${hideHints && feedbackState !== 'success' ? 'hidden-ref' : ''}`}
      >
        {showPinyinRef ? item.pinyinDisplay : '请直接拼出拼音'}
      </div>

      <div className="slots-row" aria-label="拼音输入进度">
        {steps.map((step, idx) => {
          const isDone = idx < currentStepIndex || feedbackState === 'success';
          const isActive = idx === currentStepIndex && feedbackState !== 'success';
          const prevStep = idx > 0 ? steps[idx - 1] : null;
          const needsDivider = prevStep && prevStep.syllableIndex !== step.syllableIndex;

          const slotClass = [
            'key-slot',
            step.isTone ? 'tone-slot' : '',
            isDone ? 'done' : '',
            isActive ? 'active' : '',
            hideHints && !isDone && !(isActive && revealCurrentStep) ? 'masked' : '',
          ]
            .filter(Boolean)
            .join(' ');

          const revealedChar = step.isTone
            ? TONE_LABELS[step.key] ?? step.key
            : step.key.toUpperCase();

          let displayChar = revealedChar;
          if (hideHints && !isDone) {
            if (isActive && revealCurrentStep) {
              displayChar = revealedChar;
            } else if (isActive) {
              displayChar = step.isTone ? '声调?' : '?';
            } else {
              displayChar = step.isTone ? '♪' : '·';
            }
          }

          return (
            <React.Fragment key={idx}>
              {needsDivider && <span className="slot-divider" />}
              <div className={slotClass}>{displayChar}</div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
