import { describe, expect, it } from 'vitest';
import { newProgress, review } from '../src/lib/scheduler';
import { topicReadiness } from '../src/lib/readiness';
import type { ItemProgress } from '../src/lib/types';
import { DAY, mcq, T0 } from './helpers';

describe('topicReadiness', () => {
  const a = mcq('a', false, 'MARCH');
  const b = mcq('b', false, 'MARCH');
  const c = mcq('c', false, 'Side');

  it('alustamata teema', () => {
    const r = topicReadiness([a, b, c], new Map(), T0);
    expect(r.map((x) => [x.topic, x.level, x.recall])).toEqual([
      ['MARCH', 'notStarted', 0],
      ['Side', 'notStarted', 0]
    ]);
  });

  it('esimene kokkupuude ei ole veel "värske", kinnistunud teadmine on', () => {
    const ok = { kind: 'checked', correct: true } as const;
    const first = new Map<string, ItemProgress>();
    const second = new Map<string, ItemProgress>();
    let last = T0;
    for (const item of [a, b]) {
      const p1 = review(item, newProgress(item, T0), ok, T0, { deterministic: true }).progress;
      first.set(item.id, p1);
      const p2 = review(item, p1, ok, p1.card.due, { deterministic: true }).progress;
      second.set(item.id, p2);
      if (p1.card.due > last) last = p1.card.due;
    }
    expect(topicReadiness([a, b], first, new Date(T0.getTime() + 60 * 1000))[0].level).toBe('learning');
    const r = topicReadiness([a, b], second, new Date(last.getTime() + 60 * 1000))[0];
    expect(r.level).toBe('fresh');
    expect(r.seen).toBe(2);
  });

  it('pool nägemata on "õpid", kordamise aja saabudes "aeg korrata"', () => {
    const p = review(a, newProgress(a, T0), { kind: 'checked', correct: true }, T0, { deterministic: true }).progress;
    const stored = new Map([['a', p]]);
    const half = topicReadiness([a, b], stored, new Date(T0.getTime() + 60 * 1000))[0];
    expect(half.level).toBe('learning');
    expect(half.recall).toBeLessThan(0.6);
    const old = topicReadiness([a], stored, new Date(T0.getTime() + 90 * DAY))[0];
    expect(old.level).toBe('due');
    expect(old.due).toBe(1);
  });
});
