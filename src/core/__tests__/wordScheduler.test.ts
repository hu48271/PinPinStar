import { describe, expect, it } from 'vitest';
import {
  getGradeStats,
  getPoolStats,
  pickNextSmartWord,
  updateWordMasteryRecord,
} from '../wordScheduler';
import { VOCAB_ENTRIES_BY_GRADE } from '../../data/vocab';
import { WordMasteryRecord } from '../../types';

describe('wordScheduler', () => {
  it('filters accurately by selected grades and computes mastery/mistake stats', () => {
    const g1First = VOCAB_ENTRIES_BY_GRADE[1][0];
    const g1Second = VOCAB_ENTRIES_BY_GRADE[1][1];
    const g2First = VOCAB_ENTRIES_BY_GRADE[2][0];

    const mastery: Record<string, WordMasteryRecord> = {
      [g1First.id]: updateWordMasteryRecord(undefined, true, 1000),
      [g1Second.id]: updateWordMasteryRecord(undefined, false, 2000),
      [g2First.id]: updateWordMasteryRecord(undefined, true, 3000),
    };

    const g1Stats = getGradeStats(1, mastery);
    expect(g1Stats.mastered).toBe(1);
    expect(g1Stats.mistakes).toBe(1);
    expect(g1Stats.unseen).toBe(g1Stats.total - 2);

    const g12Stats = getPoolStats([1, 2], mastery);
    expect(g12Stats.mastered).toBe(2);
    expect(g12Stats.mistakes).toBe(1);
  });

  it('prioritizes mistake words in onlyMistakes mode and clears them after a clean solve', () => {
    const target = VOCAB_ENTRIES_BY_GRADE[1][0];
    let mastery: Record<string, WordMasteryRecord> = {
      [target.id]: updateWordMasteryRecord(undefined, false, 1000),
    };

    const picked = pickNextSmartWord({
      grades: [1],
      wordMastery: mastery,
      recentIds: [],
      onlyMistakes: true,
      rng: () => 0,
    });
    expect(picked?.id).toBe(target.id);

    // Clean solve clears needsReview and marks mastered
    mastery = {
      [target.id]: updateWordMasteryRecord(mastery[target.id], true, 2000),
    };
    expect(mastery[target.id].mastered).toBe(true);
    expect(mastery[target.id].needsReview).toBe(false);

    const pickedAfterClear = pickNextSmartWord({
      grades: [1],
      wordMastery: mastery,
      recentIds: [],
      onlyMistakes: true,
    });
    expect(pickedAfterClear).toBeNull();
  });

  it('only draws words belonging to the selected grades', () => {
    const picked = pickNextSmartWord({
      grades: [3],
      wordMastery: {},
      recentIds: [],
      rng: () => 0.25,
    });
    expect(picked?.grade).toBe(3);
  });

  it('strictly enforces cooldown so recent mistake/mastered words never repeat immediately', () => {
    const g1 = VOCAB_ENTRIES_BY_GRADE[1];
    const mastery: Record<string, WordMasteryRecord> = {
      [g1[0].id]: updateWordMasteryRecord(undefined, false, 1000),
      [g1[1].id]: updateWordMasteryRecord(undefined, true, 2000),
    };
    const recentIds = [g1[0].id, g1[1].id];

    // Even across all roll values from 0.0 to 0.99, neither recent word should be picked
    for (let i = 0; i < 20; i++) {
      const picked = pickNextSmartWord({
        grades: [1],
        wordMastery: mastery,
        recentIds,
        rng: () => i / 20,
      });
      expect(picked).not.toBeNull();
      expect(recentIds).not.toContain(picked!.id);
    }
  });

  it('heavily favors unseen new words (~70%) over cooled-down mistakes (~20%) and mastered (~10%)', () => {
    const g1 = VOCAB_ENTRIES_BY_GRADE[1];
    const mastery: Record<string, WordMasteryRecord> = {};
    // 10 mistakes + 10 mastered, rest unseen (~250+ words)
    for (let i = 0; i < 10; i++) {
      mastery[g1[i].id] = updateWordMasteryRecord(undefined, false, 1000 + i);
    }
    for (let i = 10; i < 20; i++) {
      mastery[g1[i].id] = updateWordMasteryRecord(undefined, true, 2000 + i);
    }

    let unseenPicks = 0;
    const trials = 100;
    for (let i = 0; i < trials; i++) {
      const roll = i / trials;
      let calls = 0;
      const picked = pickNextSmartWord({
        grades: [1],
        wordMastery: mastery,
        recentIds: [],
        rng: () => (calls++ === 0 ? roll : 0.5),
      });
      if (picked && !mastery[picked.id]) {
        unseenPicks += 1;
      }
    }

    expect(unseenPicks).toBeGreaterThanOrEqual(65);
    expect(unseenPicks).toBeLessThanOrEqual(75);
  });
});
