import { describe, expect, it } from 'vitest';
import { buildQueue, queueStats, requeueIfWrong } from '../src/lib/queue';
import { newProgress, review } from '../src/lib/scheduler';
import type { Item, ItemProgress } from '../src/lib/types';
import { DAY, card, mcq, ordering, T0 } from './helpers';

function seen(item: Item, correct: boolean, at: Date, confidence?: 'sure'): ItemProgress {
  return review(item, newProgress(item, at), { kind: 'checked', correct, confidence }, at, { deterministic: true }).progress;
}

describe('buildQueue', () => {
  const items = [mcq('n1'), mcq('crit', true), mcq('norm'), mcq('confErr'), card('n2'), ordering('n3')];
  const later = new Date(T0.getTime() + 30 * DAY);
  const stored = new Map<string, ItemProgress>([
    ['crit', seen(items[1], true, T0)],
    ['norm', seen(items[2], true, T0)],
    ['confErr', seen(items[3], false, T0, 'sure')]
  ]);

  it('kordamist vajavad enne uusi; kindel eksimus ja ohutuskriitiline eespool', () => {
    const q = buildQueue(items, stored, later, 10).map((i) => i.id);
    expect(q).toEqual(['confErr', 'crit', 'norm', 'n1', 'n2', 'n3']);
  });

  it('piirab sessiooni suurusega', () => {
    expect(buildQueue(items, stored, later, 2).map((i) => i.id)).toEqual(['confErr', 'crit']);
  });

  it('teemafilter', () => {
    const mixed = [mcq('a', false, 'X'), mcq('b', false, 'Y')];
    expect(buildQueue(mixed, new Map(), T0, 10, 'Y').map((i) => i.id)).toEqual(['b']);
  });

  it('veel mitte tähtajal olevaid küsimusi ei võeta', () => {
    const justNow = new Map([['norm', seen(items[2], true, T0)]]);
    const q = buildQueue([items[2]], justNow, new Date(T0.getTime() + 1000), 10);
    expect(q).toEqual([]);
  });

  it('queueStats loeb tähtajal ja uued', () => {
    expect(queueStats(items, stored, later)).toEqual({ due: 3, fresh: 3 });
  });
});

describe('requeueIfWrong', () => {
  it('vale vastus lisatakse lõppu ainult ühe korra', () => {
    const a = mcq('a');
    const b = mcq('b');
    const done = new Set<string>();
    let q: Item[] = [a, b];
    q = requeueIfWrong(q, a, true, done);
    expect(q.map((i) => i.id)).toEqual(['a', 'b', 'a']);
    q = requeueIfWrong(q, a, true, done);
    expect(q.map((i) => i.id)).toEqual(['a', 'b', 'a']);
    expect(requeueIfWrong(q, b, false, done)).toBe(q);
  });
});
