import {
  ALL_VOCAB_ENTRIES,
  compileVocabEntry,
  RawVocabEntry,
  VOCAB_ENTRIES_BY_GRADE,
} from '../data/vocab';
import { GradeNumber, PracticeItem, WordMasteryRecord } from '../types';

export interface VocabPoolStats {
  total: number;
  mastered: number;
  mistakes: number;
  unseen: number;
}

export function getEntriesForGrades(grades: GradeNumber[]): RawVocabEntry[] {
  const unique = Array.from(new Set(grades)).sort((a, b) => a - b);
  if (unique.length === 0) return ALL_VOCAB_ENTRIES;
  return unique.flatMap((g) => VOCAB_ENTRIES_BY_GRADE[g]);
}

export function getPoolStats(
  grades: GradeNumber[],
  wordMastery: Record<string, WordMasteryRecord>
): VocabPoolStats {
  const entries = getEntriesForGrades(grades);
  let mastered = 0;
  let mistakes = 0;
  let unseen = 0;

  for (const e of entries) {
    const rec = wordMastery[e.id];
    if (!rec) {
      unseen += 1;
    } else if (rec.needsReview) {
      mistakes += 1;
    } else if (rec.mastered) {
      mastered += 1;
    } else {
      unseen += 1;
    }
  }

  return {
    total: entries.length,
    mastered,
    mistakes,
    unseen,
  };
}

export function getGradeStats(
  grade: GradeNumber,
  wordMastery: Record<string, WordMasteryRecord>
): VocabPoolStats {
  return getPoolStats([grade], wordMastery);
}

export interface PickWordOptions {
  grades: GradeNumber[];
  wordMastery: Record<string, WordMasteryRecord>;
  recentIds: string[];
  onlyMistakes?: boolean;
  rng?: () => number;
}

/**
 * Smart spaced-priority scheduler:
 * - If onlyMistakes is true, draws exclusively from words needing review in selected grades.
 * - Otherwise enforces strict cooldown (never picks words in recentIds as long as any
 *   non-recent word exists in the pool) and prioritizes unseen new words:
 *   70% unseen new words, 20% cooled-down mistakes, 10% oldest cooled-down mastered words.
 */
export function pickNextSmartWord(options: PickWordOptions): PracticeItem | null {
  const { grades, wordMastery, recentIds, onlyMistakes = false, rng = Math.random } = options;
  const allEntries = getEntriesForGrades(grades);
  if (allEntries.length === 0) return null;

  const recentSet = new Set(recentIds);
  const lastWordId = recentIds.length > 0 ? recentIds[recentIds.length - 1] : null;

  const mistakesAll: RawVocabEntry[] = [];
  const unseenAll: RawVocabEntry[] = [];
  const masteredAll: RawVocabEntry[] = [];

  for (const e of allEntries) {
    const rec = wordMastery[e.id];
    if (rec?.needsReview) {
      mistakesAll.push(e);
    } else if (rec?.mastered) {
      masteredAll.push(e);
    } else {
      unseenAll.push(e);
    }
  }

  if (onlyMistakes) {
    if (mistakesAll.length === 0) return null;
    const freshMistakes = mistakesAll.filter((e) => !recentSet.has(e.id));
    const nonImmediate = mistakesAll.filter((e) => e.id !== lastWordId);
    const pool =
      freshMistakes.length > 0
        ? freshMistakes
        : nonImmediate.length > 0
          ? nonImmediate
          : mistakesAll;
    const chosen = pool[Math.floor(rng() * pool.length)];
    return compileVocabEntry(chosen);
  }

  // Strictly exclude recently seen words from every bucket first
  const freshUnseen = unseenAll.filter((e) => !recentSet.has(e.id));
  const freshMistakes = mistakesAll.filter((e) => !recentSet.has(e.id));
  const freshMastered = masteredAll.filter((e) => !recentSet.has(e.id));

  const buckets: Array<{ items: RawVocabEntry[]; weight: number; sortOldest?: boolean }> = [];
  if (freshUnseen.length > 0) {
    buckets.push({ items: freshUnseen, weight: 0.7 });
  }
  if (freshMistakes.length > 0) {
    buckets.push({ items: freshMistakes, weight: 0.2 });
  }
  if (freshMastered.length > 0) {
    buckets.push({ items: freshMastered, weight: 0.1, sortOldest: true });
  }

  // Fallback only if the entire pool is smaller than recentIds
  if (buckets.length === 0) {
    const nonImmediate = allEntries.filter((e) => e.id !== lastWordId);
    const fallbackPool = nonImmediate.length > 0 ? nonImmediate : allEntries;
    const chosen = fallbackPool[Math.floor(rng() * fallbackPool.length)];
    return compileVocabEntry(chosen);
  }

  const totalWeight = buckets.reduce((sum, b) => sum + b.weight, 0);
  let roll = rng() * totalWeight;
  let chosenBucket = buckets[0];

  for (const bucket of buckets) {
    roll -= bucket.weight;
    if (roll <= 0) {
      chosenBucket = bucket;
      break;
    }
  }

  if (chosenBucket.sortOldest) {
    const sorted = [...chosenBucket.items].sort((a, b) => {
      const ta = wordMastery[a.id]?.lastPracticedAt ?? 0;
      const tb = wordMastery[b.id]?.lastPracticedAt ?? 0;
      return ta - tb;
    });
    const topSlice = sorted.slice(0, Math.min(10, sorted.length));
    const chosen = topSlice[Math.floor(rng() * topSlice.length)];
    return compileVocabEntry(chosen);
  }

  const chosen = chosenBucket.items[Math.floor(rng() * chosenBucket.items.length)];
  return compileVocabEntry(chosen);
}

export function updateWordMasteryRecord(
  prev: WordMasteryRecord | undefined,
  cleanSolve: boolean,
  now: number = Date.now()
): WordMasteryRecord {
  if (cleanSolve) {
    return {
      mastered: true,
      needsReview: false,
      correctCount: (prev?.correctCount ?? 0) + 1,
      wrongCount: prev?.wrongCount ?? 0,
      lastPracticedAt: now,
    };
  }

  return {
    mastered: false,
    needsReview: true,
    correctCount: prev?.correctCount ?? 0,
    wrongCount: (prev?.wrongCount ?? 0) + 1,
    lastPracticedAt: now,
  };
}
