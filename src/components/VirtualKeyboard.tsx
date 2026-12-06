import React from 'react';
import { FINGER_INFO, LETTER_ROWS, TONE_KEYS } from '../data/keyboardLayout';
import { KeyMeta, ToneMode } from '../types';

interface VirtualKeyboardProps {
  targetKey: string | null;
  pressedFeedback: { key: string; ok: boolean } | null;
  toneMode: ToneMode;
  onVirtualKeyPress?: (key: string) => void;
}

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  targetKey,
  pressedFeedback,
  toneMode,
  onVirtualKeyPress,
}) => {
  const renderKey = (meta: KeyMeta, isToneRow = false) => {
    const isTarget = targetKey === meta.key;
    const isPressedOk = pressedFeedback?.key === meta.key && pressedFeedback.ok;
    const isPressedWrong = pressedFeedback?.key === meta.key && !pressedFeedback.ok;
    const fingerStyle = FINGER_INFO[meta.finger];

    const classes = ['kb-key'];
    if (isToneRow) classes.push('tone-key');
    if (isToneRow && toneMode === 'relaxed') classes.push('tone-dimmed');
    if (isTarget) classes.push('is-target');
    if (isPressedOk) classes.push('is-pressed-ok');
    if (isPressedWrong) classes.push('is-pressed-wrong');

    return (
      <button
        key={meta.code}
        type="button"
        tabIndex={-1}
        className={classes.join(' ')}
        style={
          {
            '--key-bg': fingerStyle.softBg,
            '--key-border': fingerStyle.color,
            '--key-shadow': fingerStyle.color,
          } as React.CSSProperties
        }
        onClick={() => onVirtualKeyPress?.(meta.key)}
        title={`${meta.label} (${fingerStyle.name})`}
      >
        <span className="kb-key-label">{meta.label}</span>
        {meta.subLabel && <span className="kb-key-sub">{meta.subLabel}</span>}
        {meta.isHomeKey && <span className="kb-home-bump" />}
      </button>
    );
  };

  return (
    <div className="keyboard-wrapper" aria-label="虚拟引导键盘">
      {toneMode === 'tone' && (
        <div className="kb-row row-tone">
          {TONE_KEYS.map((k) => renderKey(k, true))}
        </div>
      )}
      {LETTER_ROWS.map((row, idx) => (
        <div key={idx} className={`kb-row row-${idx + 1}`}>
          {row.map((k) => renderKey(k, false))}
        </div>
      ))}
    </div>
  );
};
