import { PracticeItem, ToneMode } from '../types';

export interface ExpectedStep {
  /** Expected logical key: 'a'-'z' or '1'-'4' */
  key: string;
  /** Whether this step is a tone key rather than a letter */
  isTone: boolean;
  /** Which syllable index this step belongs to (for multi-char words) */
  syllableIndex: number;
}

export interface PracticeSessionState {
  itemIndex: number;
  stepIndex: number;
  correctPresses: number;
  wrongPresses: number;
  streak: number;
  maxStreak: number;
  completed: boolean;
}

export interface KeyPressResult {
  nextState: PracticeSessionState;
  outcome: 'correct-step' | 'item-complete' | 'level-complete' | 'wrong';
  expectedKey: string | null;
}

/**
 * Build the flat sequence of expected key presses for a practice item,
 * adapting automatically to 'relaxed' vs 'tone' mode.
 */
export function buildExpectedSteps(item: PracticeItem, toneMode: ToneMode): ExpectedStep[] {
  const steps: ExpectedStep[] = [];

  if (item.syllables && item.syllables.length > 0) {
    item.syllables.forEach((syl, sylIdx) => {
      syl.inputKeys.forEach((k) => {
        steps.push({ key: k.toLowerCase(), isTone: false, syllableIndex: sylIdx });
      });
      if (toneMode === 'tone' && syl.tone >= 1 && syl.tone <= 4) {
        steps.push({ key: String(syl.tone), isTone: true, syllableIndex: sylIdx });
      }
    });
    return steps;
  }

  item.inputKeys.forEach((k) => {
    steps.push({ key: k.toLowerCase(), isTone: false, syllableIndex: 0 });
  });

  if (toneMode === 'tone' && item.tone >= 1 && item.tone <= 4) {
    steps.push({ key: String(item.tone), isTone: true, syllableIndex: 0 });
  }

  return steps;
}

export function createInitialSession(): PracticeSessionState {
  return {
    itemIndex: 0,
    stepIndex: 0,
    correctPresses: 0,
    wrongPresses: 0,
    streak: 0,
    maxStreak: 0,
    completed: false,
  };
}

export function getCurrentExpectedStep(
  items: PracticeItem[],
  state: PracticeSessionState,
  toneMode: ToneMode
): ExpectedStep | null {
  if (state.completed || state.itemIndex >= items.length) {
    return null;
  }
  const steps = buildExpectedSteps(items[state.itemIndex], toneMode);
  return steps[state.stepIndex] ?? null;
}

export function processKeyPress(
  items: PracticeItem[],
  state: PracticeSessionState,
  pressedKey: string,
  toneMode: ToneMode
): KeyPressResult {
  if (state.completed || state.itemIndex >= items.length) {
    return { nextState: state, outcome: 'level-complete', expectedKey: null };
  }

  const currentItem = items[state.itemIndex];
  const steps = buildExpectedSteps(currentItem, toneMode);
  const expected = steps[state.stepIndex];

  if (!expected) {
    return { nextState: state, outcome: 'level-complete', expectedKey: null };
  }

  const normalized = pressedKey.toLowerCase();

  if (normalized === expected.key) {
    const nextCorrect = state.correctPresses + 1;
    const nextStreak = state.streak + 1;
    const nextMaxStreak = Math.max(state.maxStreak, nextStreak);
    const nextStepIndex = state.stepIndex + 1;

    if (nextStepIndex < steps.length) {
      return {
        nextState: {
          ...state,
          stepIndex: nextStepIndex,
          correctPresses: nextCorrect,
          streak: nextStreak,
          maxStreak: nextMaxStreak,
        },
        outcome: 'correct-step',
        expectedKey: expected.key,
      };
    }

    const nextItemIndex = state.itemIndex + 1;
    const isLevelComplete = nextItemIndex >= items.length;

    return {
      nextState: {
        ...state,
        itemIndex: isLevelComplete ? state.itemIndex : nextItemIndex,
        stepIndex: isLevelComplete ? nextStepIndex : 0,
        correctPresses: nextCorrect,
        streak: nextStreak,
        maxStreak: nextMaxStreak,
        completed: isLevelComplete,
      },
      outcome: isLevelComplete ? 'level-complete' : 'item-complete',
      expectedKey: expected.key,
    };
  }

  return {
    nextState: {
      ...state,
      wrongPresses: state.wrongPresses + 1,
      streak: 0,
    },
    outcome: 'wrong',
    expectedKey: expected.key,
  };
}

export function calculateAccuracy(correctPresses: number, wrongPresses: number): number {
  const total = correctPresses + wrongPresses;
  if (total === 0) return 100;
  return Math.round((correctPresses / total) * 100);
}

/**
 * Kid-friendly star rating: always grants at least 1 star upon completion
 * so 5-7 year old learners never feel defeated.
 */
export function calculateStars(accuracy: number): 1 | 2 | 3 {
  if (accuracy >= 90) return 3;
  if (accuracy >= 70) return 2;
  return 1;
}
