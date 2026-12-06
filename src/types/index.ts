export type FingerId =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky'
  | 'thumb';

export type ToneMode = 'relaxed' | 'tone';

export type ToneNumber = 0 | 1 | 2 | 3 | 4;

export type GradeNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type Semester = '上' | '下';

export interface WordMasteryRecord {
  mastered: boolean;
  needsReview: boolean;
  correctCount: number;
  wrongCount: number;
  lastPracticedAt: number;
}

export interface PracticeItem {
  id: string;
  /** Large primary display text (Chinese character, word, or pinyin letter) */
  display: string;
  /** Pinyin with tone mark for display, e.g. 'mā', 'lǜ', 'zh', 'a' */
  pinyinDisplay: string;
  /** Lowercase physical letter keys to press in sequence, e.g. ['l', 'v'] or ['b', 'a', 'b', 'a'] */
  inputKeys: string[];
  /** Tone number for tone-challenge mode: 1-4 for tones, 0 for no tone / neutral / pure letter */
  tone: ToneNumber;
  /** Per-syllable tones for multi-character words (optional; if omitted uses [tone]) */
  syllables?: Array<{
    char: string;
    pinyinDisplay: string;
    inputKeys: string[];
    tone: ToneNumber;
  }>;
  /** Kid-friendly Chinese TTS text (uses elementary school reading sounds for initials/finals) */
  speechText: string;
  /** Optional emoji to help 5-7yo kids visualize the word */
  emoji?: string;
  /** Optional hint shown on card, e.g. 'ü 按键盘上的 V 键哦' */
  hint?: string;
  /** Optional grade metadata for elementary school vocabulary */
  grade?: GradeNumber;
  semester?: Semester;
}

export interface LevelConfig {
  id: string;
  order: number;
  islandId: IslandId;
  title: string;
  subtitle: string;
  emoji: string;
  items: PracticeItem[];
}

export type IslandId = 'keyboard' | 'initials' | 'finals' | 'words';

export interface IslandConfig {
  id: IslandId;
  title: string;
  subtitle: string;
  emoji: string;
  accentColor: string;
  bgColor: string;
}

export interface KeyMeta {
  /** Physical KeyboardEvent.code, e.g. 'KeyA', 'Digit1' */
  code: string;
  /** Normalized logical key, e.g. 'a', '1' */
  key: string;
  /** Main label rendered on keycap */
  label: string;
  /** Optional secondary label, e.g. 'ü' on V key or tone mark on 1-4 */
  subLabel?: string;
  /** Finger responsible for pressing this key */
  finger: FingerId;
  /** Whether key has home-row tactile bump (F and J) */
  isHomeKey?: boolean;
  /** Row index (0 = number row, 1 = top, 2 = home, 3 = bottom) */
  row: number;
}

export interface BadgeConfig {
  id: string;
  title: string;
  description: string;
  emoji: string;
  color: string;
}

export interface UserSettings {
  toneMode: ToneMode;
  soundEnabled: boolean;
  speechEnabled: boolean;
  speechRate: number;
  unlockAllLevels: boolean;
}

export interface LevelRecord {
  stars: number; // 1..3
  bestAccuracy: number; // 0..100
  completedCount: number;
}

export interface UserProgress {
  completedLevels: Record<string, LevelRecord>;
  unlockedBadges: string[];
  totalCorrectItems: number;
  totalToneModeCompletions: number;
  bestEndlessScore: number;
  wordMastery: Record<string, WordMasteryRecord>;
  endlessGrades: GradeNumber[];
  settings: UserSettings;
}

export interface ElectronAPI {
  isElectron: boolean;
  loadProgress: () => Promise<UserProgress | null>;
  saveProgress: (data: UserProgress) => Promise<boolean>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}
