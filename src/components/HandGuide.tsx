import React from 'react';
import { FINGER_INFO, KEY_BY_LOGICAL } from '../data/keyboardLayout';
import { FingerId } from '../types';

interface HandGuideProps {
  targetKey: string | null;
}

const HandSvg: React.FC<{ side: 'left' | 'right'; activeFinger: FingerId | null }> = ({
  side,
  activeFinger,
}) => {
  const isLeft = side === 'left';
  // Left hand order (left to right): pinky, ring, middle, index, thumb
  // Right hand order (left to right): thumb, index, middle, ring, pinky
  const fingers: Array<{ id: FingerId; x: number; y: number; h: number }> = isLeft
    ? [
        { id: 'left-pinky', x: 10, y: 24, h: 30 },
        { id: 'left-ring', x: 26, y: 14, h: 38 },
        { id: 'left-middle', x: 42, y: 8, h: 44 },
        { id: 'left-index', x: 58, y: 15, h: 37 },
        { id: 'thumb', x: 75, y: 36, h: 24 },
      ]
    : [
        { id: 'thumb', x: 9, y: 36, h: 24 },
        { id: 'right-index', x: 26, y: 15, h: 37 },
        { id: 'right-middle', x: 42, y: 8, h: 44 },
        { id: 'right-ring', x: 58, y: 14, h: 38 },
        { id: 'right-pinky', x: 74, y: 24, h: 30 },
      ];

  return (
    <svg width="96" height="72" viewBox="0 0 96 72" aria-label={isLeft ? '左手示意图' : '右手示意图'}>
      {/* Palm */}
      <rect
        x={isLeft ? 12 : 20}
        y="40"
        width="64"
        height="28"
        rx="14"
        fill="#FDE6C4"
        stroke="#E8B88A"
        strokeWidth="2"
      />
      {/* Fingers */}
      {fingers.map((f) => {
        const isActive = activeFinger === f.id;
        const info = FINGER_INFO[f.id];
        return (
          <g key={f.id}>
            <rect
              x={f.x}
              y={f.y}
              width="12"
              height={f.h}
              rx="6"
              fill={isActive ? info.color : '#FDE6C4'}
              stroke={isActive ? '#0F172A' : '#E8B88A'}
              strokeWidth={isActive ? 2.5 : 1.8}
            />
            {isActive && (
              <circle cx={f.x + 6} cy={f.y + 5} r="3.5" fill="#FFFFFF" />
            )}
          </g>
        );
      })}
    </svg>
  );
};

export const HandGuide: React.FC<HandGuideProps> = ({ targetKey }) => {
  const keyMeta = targetKey ? KEY_BY_LOGICAL[targetKey] : null;
  const activeFinger = keyMeta ? keyMeta.finger : null;
  const fingerInfo = activeFinger ? FINGER_INFO[activeFinger] : null;

  return (
    <div className="hand-guide-bar">
      <div className="hand-instruction">
        {keyMeta && fingerInfo ? (
          <>
            <span className="finger-dot" style={{ background: fingerInfo.color }} />
            <span>
              请用 <strong>{fingerInfo.name}</strong> 按下{' '}
              <strong style={{ color: '#0284c7', fontSize: 18 }}>
                {keyMeta.label}
                {keyMeta.subLabel ? ` (${keyMeta.subLabel})` : ''}
              </strong>
            </span>
          </>
        ) : (
          <span>小手轻轻放在基准键 F 和 J 上哦</span>
        )}
      </div>
      <div className="hands-svg-wrap">
        <HandSvg side="left" activeFinger={activeFinger} />
        <HandSvg side="right" activeFinger={activeFinger} />
      </div>
    </div>
  );
};
