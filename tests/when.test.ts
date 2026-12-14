import { describe, expect, it } from 'vitest';
import { whenText } from '../src/lib/when';

describe('whenText', () => {
  const now = new Date(2026, 0, 5, 9, 0);
  const at = (d: number, h: number, m = 0) => new Date(2026, 0, 5 + d, h, m);
  it('minutid', () => {
    expect(whenText(at(0, 9, 1), now)).toBe('mõne minuti pärast');
    expect(whenText(at(0, 9, 40), now)).toBe('umbes 40 minuti pärast');
  });
  it('täna, homme, päevad', () => {
    expect(whenText(at(0, 18, 30), now)).toBe('täna kell 18:30');
    expect(whenText(at(1, 7), now)).toBe('homme');
    expect(whenText(at(5, 7), now)).toBe('5 päeva pärast');
  });
});
