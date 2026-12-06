import { describe, expect, it } from 'vitest';
import { buildExpectedSteps } from '../../core/typingEngine';
import { ENDLESS_WORDS, pickNextEndlessWord } from '../endlessWords';
import { KEY_BY_LOGICAL } from '../keyboardLayout';

describe('endlessWords bank & picker', () => {
  it('contains at least 60 unique words with valid keys and syllables', () => {
    expect(ENDLESS_WORDS.length).toBeGreaterThanOrEqual(60);

    const ids = new Set<string>();
    const displays = new Set<string>();

    ENDLESS_WORDS.forEach((word) => {
      expect(ids.has(word.id)).toBe(false);
      expect(displays.has(word.display)).toBe(false);
      ids.add(word.id);
      displays.add(word.display);

      expect(word.speechText).toBe(word.display);
      expect(word.syllables && word.syllables.length).toBeGreaterThanOrEqual(2);

      word.inputKeys.forEach((k) => {
        expect(KEY_BY_LOGICAL[k]).toBeDefined();
      });

      const relaxedSteps = buildExpectedSteps(word, 'relaxed');
      expect(relaxedSteps.map((s) => s.key)).toEqual(word.inputKeys);

      const toneSteps = buildExpectedSteps(word, 'tone');
      expect(toneSteps.length).toBeGreaterThanOrEqual(relaxedSteps.length);
    });
  });

  it('avoids recently seen word IDs when picking the next endless word', () => {
    const recent = ENDLESS_WORDS.slice(0, ENDLESS_WORDS.length - 1).map((w) => w.id);
    const picked = pickNextEndlessWord(recent, () => 0);
    expect(picked.id).toBe(ENDLESS_WORDS[ENDLESS_WORDS.length - 1].id);
  });
});
