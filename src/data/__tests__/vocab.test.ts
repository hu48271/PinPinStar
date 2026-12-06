import { describe, expect, it } from 'vitest';
import { KEY_BY_LOGICAL } from '../keyboardLayout';
import {
  ALL_VOCAB_ENTRIES,
  compileVocabEntry,
  VOCAB_ENTRIES_BY_GRADE,
} from '../vocab';

describe('Elementary School 1-6 Graded Vocabulary', () => {
  it('covers all 6 grades with over 2,000 unique words and valid pinyin/keys/tones', () => {
    expect(ALL_VOCAB_ENTRIES.length).toBeGreaterThanOrEqual(2000);

    for (const g of [1, 2, 3, 4, 5, 6] as const) {
      expect(VOCAB_ENTRIES_BY_GRADE[g].length).toBeGreaterThanOrEqual(250);
    }

    const seenWords = new Set<string>();

    for (const entry of ALL_VOCAB_ENTRIES) {
      expect(seenWords.has(entry.word)).toBe(false);
      seenWords.add(entry.word);

      const item = compileVocabEntry(entry);
      expect(item.display).toBe(entry.word);
      expect(item.inputKeys.length).toBeGreaterThan(0);
      expect(item.syllables?.length).toBe(Array.from(entry.word).length);

      for (const key of item.inputKeys) {
        expect(KEY_BY_LOGICAL[key], `Invalid key "${key}" in word "${entry.word}"`).toBeDefined();
      }

      for (const syl of item.syllables ?? []) {
        expect(syl.inputKeys.length, `Empty keys in "${entry.word}" (${syl.char})`).toBeGreaterThan(0);
        expect(syl.tone).toBeGreaterThanOrEqual(0);
        expect(syl.tone).toBeLessThanOrEqual(4);
      }
    }
  });

  it('handles tricky textbook polyphones and ü -> v rules accurately', () => {
    const findCompiled = (word: string) => {
      const found = ALL_VOCAB_ENTRIES.find((e) => e.word === word);
      expect(found, `Expected word "${word}" in vocab`).toBeDefined();
      return compileVocabEntry(found!);
    };

    const lvYe = findCompiled('绿叶');
    expect(lvYe.inputKeys.join('')).toBe('lvye');

    const nvEr = findCompiled('女儿');
    expect(nvEr.inputKeys.join('')).toBe('nver');

    const lvXing = findCompiled('旅行');
    expect(lvXing.inputKeys.join('')).toBe('lvxing');

    const zhangDa = findCompiled('长大');
    expect(zhangDa.syllables?.map((s) => `${s.inputKeys.join('')}${s.tone}`)).toEqual([
      'zhang3',
      'da4',
    ]);

    const tingYinYue = findCompiled('听音乐');
    expect(tingYinYue.syllables?.map((s) => `${s.inputKeys.join('')}${s.tone}`)).toEqual([
      'ting1',
      'yin1',
      'yue4',
    ]);

    const yiMuYiYang = findCompiled('一模一样');
    expect(yiMuYiYang.syllables?.map((s) => `${s.inputKeys.join('')}${s.tone}`)).toEqual([
      'yi1',
      'mu2',
      'yi1',
      'yang4',
    ]);
  });
});
