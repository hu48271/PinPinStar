import { FingerId, KeyMeta } from '../types';

export const FINGER_INFO: Record<
  FingerId,
  { name: string; shortName: string; color: string; softBg: string }
> = {
  'left-pinky': {
    name: '左手小拇指',
    shortName: '左小指',
    color: '#F472B6',
    softBg: '#FCE7F3',
  },
  'left-ring': {
    name: '左手无名指',
    shortName: '左无名指',
    color: '#FB923C',
    softBg: '#FFEDD5',
  },
  'left-middle': {
    name: '左手中指',
    shortName: '左中指',
    color: '#FACC15',
    softBg: '#FEF9C3',
  },
  'left-index': {
    name: '左手食指',
    shortName: '左食指',
    color: '#4ADE80',
    softBg: '#DCFCE7',
  },
  'right-index': {
    name: '右手食指',
    shortName: '右食指',
    color: '#38BDF8',
    softBg: '#E0F2FE',
  },
  'right-middle': {
    name: '右手中指',
    shortName: '右中指',
    color: '#818CF8',
    softBg: '#E0E7FF',
  },
  'right-ring': {
    name: '右手无名指',
    shortName: '右无名指',
    color: '#C084FC',
    softBg: '#F3E8FF',
  },
  'right-pinky': {
    name: '右手小拇指',
    shortName: '右小指',
    color: '#FB7185',
    softBg: '#FFE4E6',
  },
  thumb: {
    name: '大拇指',
    shortName: '大拇指',
    color: '#94A3B8',
    softBg: '#F1F5F9',
  },
};

export const TONE_KEYS: KeyMeta[] = [
  { code: 'Digit1', key: '1', label: '1', subLabel: 'ˉ 一声', finger: 'left-pinky', row: 0 },
  { code: 'Digit2', key: '2', label: '2', subLabel: 'ˊ 二声', finger: 'left-ring', row: 0 },
  { code: 'Digit3', key: '3', label: '3', subLabel: 'ˇ 三声', finger: 'left-middle', row: 0 },
  { code: 'Digit4', key: '4', label: '4', subLabel: 'ˋ 四声', finger: 'left-index', row: 0 },
];

export const LETTER_ROWS: KeyMeta[][] = [
  [
    { code: 'KeyQ', key: 'q', label: 'Q', finger: 'left-pinky', row: 1 },
    { code: 'KeyW', key: 'w', label: 'W', finger: 'left-ring', row: 1 },
    { code: 'KeyE', key: 'e', label: 'E', finger: 'left-middle', row: 1 },
    { code: 'KeyR', key: 'r', label: 'R', finger: 'left-index', row: 1 },
    { code: 'KeyT', key: 't', label: 'T', finger: 'left-index', row: 1 },
    { code: 'KeyY', key: 'y', label: 'Y', finger: 'right-index', row: 1 },
    { code: 'KeyU', key: 'u', label: 'U', finger: 'right-index', row: 1 },
    { code: 'KeyI', key: 'i', label: 'I', finger: 'right-middle', row: 1 },
    { code: 'KeyO', key: 'o', label: 'O', finger: 'right-ring', row: 1 },
    { code: 'KeyP', key: 'p', label: 'P', finger: 'right-pinky', row: 1 },
  ],
  [
    { code: 'KeyA', key: 'a', label: 'A', finger: 'left-pinky', row: 2 },
    { code: 'KeyS', key: 's', label: 'S', finger: 'left-ring', row: 2 },
    { code: 'KeyD', key: 'd', label: 'D', finger: 'left-middle', row: 2 },
    { code: 'KeyF', key: 'f', label: 'F', finger: 'left-index', isHomeKey: true, row: 2 },
    { code: 'KeyG', key: 'g', label: 'G', finger: 'left-index', row: 2 },
    { code: 'KeyH', key: 'h', label: 'H', finger: 'right-index', row: 2 },
    { code: 'KeyJ', key: 'j', label: 'J', finger: 'right-index', isHomeKey: true, row: 2 },
    { code: 'KeyK', key: 'k', label: 'K', finger: 'right-middle', row: 2 },
    { code: 'KeyL', key: 'l', label: 'L', finger: 'right-ring', row: 2 },
  ],
  [
    { code: 'KeyZ', key: 'z', label: 'Z', finger: 'left-pinky', row: 3 },
    { code: 'KeyX', key: 'x', label: 'X', finger: 'left-ring', row: 3 },
    { code: 'KeyC', key: 'c', label: 'C', finger: 'left-middle', row: 3 },
    { code: 'KeyV', key: 'v', label: 'V', subLabel: 'ü', finger: 'left-index', row: 3 },
    { code: 'KeyB', key: 'b', label: 'B', finger: 'left-index', row: 3 },
    { code: 'KeyN', key: 'n', label: 'N', finger: 'right-index', row: 3 },
    { code: 'KeyM', key: 'm', label: 'M', finger: 'right-index', row: 3 },
  ],
];

const ALL_KEYS: KeyMeta[] = [...TONE_KEYS, ...LETTER_ROWS.flat()];

export const KEY_BY_LOGICAL: Record<string, KeyMeta> = Object.fromEntries(
  ALL_KEYS.map((k) => [k.key, k])
);

export const KEY_BY_CODE: Record<string, KeyMeta> = Object.fromEntries(
  ALL_KEYS.map((k) => [k.code, k])
);

/**
 * Convert a physical KeyboardEvent.code (or fallback key) into a normalized
 * logical key ('a'-'z', '1'-'4') so Chinese IME never blocks typing practice.
 */
export function normalizePhysicalKey(code: string, fallbackKey?: string): string | null {
  if (KEY_BY_CODE[code]) {
    return KEY_BY_CODE[code].key;
  }
  if (code.startsWith('Numpad') && code.length === 7) {
    const digit = code[6];
    if (digit >= '1' && digit <= '4') {
      return digit;
    }
  }
  if (fallbackKey) {
    const lower = fallbackKey.toLowerCase();
    if (KEY_BY_LOGICAL[lower]) {
      return lower;
    }
  }
  return null;
}
