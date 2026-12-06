import { ALL_VOCAB_ENTRIES, compileVocabEntry } from './vocab';
import { PracticeItem } from '../types';

export const ENDLESS_WORDS: PracticeItem[] = ALL_VOCAB_ENTRIES.map(compileVocabEntry);

export function pickNextEndlessWord(
  recentIds: string[],
  rng: () => number = Math.random
): PracticeItem {
  const recentSet = new Set(recentIds);
  const candidates = ALL_VOCAB_ENTRIES.filter((w) => !recentSet.has(w.id));
  const pool = candidates.length > 0 ? candidates : ALL_VOCAB_ENTRIES;
  const idx = Math.floor(rng() * pool.length);
  return compileVocabEntry(pool[idx]);
}
