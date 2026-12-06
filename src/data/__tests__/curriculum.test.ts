import { describe, expect, it } from 'vitest';
import { LEVELS } from '../curriculum';
import { KEY_BY_LOGICAL, normalizePhysicalKey } from '../keyboardLayout';

describe('curriculum & keyboardLayout integrity', () => {
  it('has 22 ordered levels with valid keys and non-empty speechText', () => {
    expect(LEVELS.length).toBe(22);

    LEVELS.forEach((level, idx) => {
      expect(level.order).toBe(idx + 1);
      expect(level.items.length).toBeGreaterThanOrEqual(6);

      level.items.forEach((item) => {
        expect(item.speechText.trim().length).toBeGreaterThan(0);
        expect(item.inputKeys.length).toBeGreaterThan(0);

        item.inputKeys.forEach((k) => {
          expect(KEY_BY_LOGICAL[k]).toBeDefined();
        });

        if (item.syllables) {
          item.syllables.forEach((s) => {
            s.inputKeys.forEach((k) => {
              expect(KEY_BY_LOGICAL[k]).toBeDefined();
            });
          });
        }
      });
    });
  });

  it('normalizes physical KeyboardEvent.code even when Chinese IME sends Process', () => {
    expect(normalizePhysicalKey('KeyA', 'Process')).toBe('a');
    expect(normalizePhysicalKey('KeyV', 'Process')).toBe('v');
    expect(normalizePhysicalKey('Digit3', 'Process')).toBe('3');
    expect(normalizePhysicalKey('Numpad2', '2')).toBe('2');
    expect(normalizePhysicalKey('Space', ' ')).toBeNull();
  });
});
