import { GradeNumber, UserProgress, UserSettings } from '../types';

const STORAGE_KEY = 'pinpinstar_user_progress_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  toneMode: 'relaxed',
  soundEnabled: true,
  speechEnabled: true,
  speechRate: 0.85,
  unlockAllLevels: false,
};

export function createDefaultProgress(): UserProgress {
  return {
    completedLevels: {},
    unlockedBadges: [],
    totalCorrectItems: 0,
    totalToneModeCompletions: 0,
    bestEndlessScore: 0,
    wordMastery: {},
    endlessGrades: [1],
    settings: { ...DEFAULT_SETTINGS },
  };
}

function normalizeGrades(raw: unknown): GradeNumber[] {
  if (!Array.isArray(raw)) return [1];
  const valid = raw.filter(
    (g): g is GradeNumber => typeof g === 'number' && g >= 1 && g <= 6
  );
  return valid.length > 0 ? Array.from(new Set(valid)).sort((a, b) => a - b) : [1];
}

function mergeWithDefaults(raw: Partial<UserProgress> | null | undefined): UserProgress {
  const base = createDefaultProgress();
  if (!raw || typeof raw !== 'object') return base;
  return {
    completedLevels: raw.completedLevels ?? {},
    unlockedBadges: Array.isArray(raw.unlockedBadges) ? raw.unlockedBadges : [],
    totalCorrectItems: typeof raw.totalCorrectItems === 'number' ? raw.totalCorrectItems : 0,
    totalToneModeCompletions:
      typeof raw.totalToneModeCompletions === 'number' ? raw.totalToneModeCompletions : 0,
    bestEndlessScore: typeof raw.bestEndlessScore === 'number' ? raw.bestEndlessScore : 0,
    wordMastery: raw.wordMastery && typeof raw.wordMastery === 'object' ? raw.wordMastery : {},
    endlessGrades: normalizeGrades(raw.endlessGrades),
    settings: {
      ...DEFAULT_SETTINGS,
      ...(raw.settings ?? {}),
    },
  };
}

export async function loadUserProgress(): Promise<UserProgress> {
  // Prefer Electron persistent userData file when running in desktop mode
  if (typeof window !== 'undefined' && window.electronAPI?.loadProgress) {
    try {
      const fromFile = await window.electronAPI.loadProgress();
      if (fromFile) {
        return mergeWithDefaults(fromFile);
      }
    } catch {
      // Fallback to localStorage
    }
  }

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return mergeWithDefaults(JSON.parse(raw));
      }
    } catch {
      // ignore corrupted storage
    }
  }

  return createDefaultProgress();
}

export async function saveUserProgress(progress: UserProgress): Promise<void> {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore quota errors
    }
  }

  if (typeof window !== 'undefined' && window.electronAPI?.saveProgress) {
    try {
      await window.electronAPI.saveProgress(progress);
    } catch {
      // ignore IPC errors
    }
  }
}
