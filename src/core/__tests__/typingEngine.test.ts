import { describe, expect, it } from 'vitest';
import {
  buildExpectedSteps,
  calculateAccuracy,
  calculateStars,
  createInitialSession,
  getCurrentExpectedStep,
  processKeyPress,
} from '../typingEngine';
import { PracticeItem } from '../../types';

const sampleItems: PracticeItem[] = [
  {
    id: 't1',
    display: '绿',
    pinyinDisplay: 'lǜ',
    inputKeys: ['l', 'v'],
    tone: 4,
    speechText: '绿',
  },
  {
    id: 't2',
    display: '爸爸',
    pinyinDisplay: 'bà ba',
    inputKeys: ['b', 'a', 'b', 'a'],
    tone: 4,
    syllables: [
      { char: '爸', pinyinDisplay: 'bà', inputKeys: ['b', 'a'], tone: 4 },
      { char: '爸', pinyinDisplay: 'ba', inputKeys: ['b', 'a'], tone: 0 },
    ],
    speechText: '爸爸',
  },
];

describe('typingEngine', () => {
  it('builds relaxed steps without tone numbers', () => {
    const steps = buildExpectedSteps(sampleItems[0], 'relaxed');
    expect(steps.map((s) => s.key)).toEqual(['l', 'v']);
    expect(steps.every((s) => !s.isTone)).toBe(true);
  });

  it('builds tone-challenge steps including 1-4 tone keys and skipping neutral tone 0', () => {
    const singleSteps = buildExpectedSteps(sampleItems[0], 'tone');
    expect(singleSteps.map((s) => s.key)).toEqual(['l', 'v', '4']);
    expect(singleSteps[2].isTone).toBe(true);

    const wordSteps = buildExpectedSteps(sampleItems[1], 'tone');
    expect(wordSteps.map((s) => s.key)).toEqual(['b', 'a', '4', 'b', 'a']);
  });

  it('advances through items and handles wrong presses gracefully without losing progress', () => {
    let state = createInitialSession();

    // Wrong key on first step
    let res = processKeyPress(sampleItems, state, 'x', 'relaxed');
    expect(res.outcome).toBe('wrong');
    expect(res.nextState.wrongPresses).toBe(1);
    expect(res.nextState.stepIndex).toBe(0);
    state = res.nextState;

    // Correct 'l'
    res = processKeyPress(sampleItems, state, 'l', 'relaxed');
    expect(res.outcome).toBe('correct-step');
    state = res.nextState;
    expect(getCurrentExpectedStep(sampleItems, state, 'relaxed')?.key).toBe('v');

    // Correct 'v' completes first item
    res = processKeyPress(sampleItems, state, 'v', 'relaxed');
    expect(res.outcome).toBe('item-complete');
    state = res.nextState;
    expect(state.itemIndex).toBe(1);
    expect(state.stepIndex).toBe(0);

    // Finish second item 'b','a','b','a'
    for (const k of ['b', 'a', 'b']) {
      res = processKeyPress(sampleItems, state, k, 'relaxed');
      expect(res.outcome).toBe('correct-step');
      state = res.nextState;
    }
    res = processKeyPress(sampleItems, state, 'a', 'relaxed');
    expect(res.outcome).toBe('level-complete');
    expect(res.nextState.completed).toBe(true);
  });

  it('calculates kid-friendly accuracy and star ratings (always at least 1 star)', () => {
    expect(calculateAccuracy(10, 0)).toBe(100);
    expect(calculateAccuracy(9, 1)).toBe(90);
    expect(calculateAccuracy(7, 3)).toBe(70);
    expect(calculateAccuracy(2, 8)).toBe(20);

    expect(calculateStars(100)).toBe(3);
    expect(calculateStars(90)).toBe(3);
    expect(calculateStars(89)).toBe(2);
    expect(calculateStars(70)).toBe(2);
    expect(calculateStars(69)).toBe(1);
    expect(calculateStars(0)).toBe(1);
  });
});
