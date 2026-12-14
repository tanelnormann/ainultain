import { describe, expect, it } from 'vitest';
import { buildQueue, queueStats, requeueIfWrong } from '../src/lib/queue';
import { newProgress, review } from '../src/lib/scheduler';
import type { Item, ItemProgress } from '../src/lib/types';
import { DAY, card, mcq, ordering, T0 } from './helpers';

/** Korratav pseudojuhuslik generaator (mulberry32). */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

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
    expect(q.slice(0, 3)).toEqual(['confErr', 'crit', 'norm']);
    expect([...q.slice(3)].sort()).toEqual(['n1', 'n2', 'n3']);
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

  it('uued küsimused tulevad juhuslikus järjekorras, kõik on alles', () => {
    const many = Array.from({ length: 30 }, (_, i) => mcq(`u${i}`));
    const ids = many.map((i) => i.id);
    const a = buildQueue(many, new Map(), T0, 30, undefined, seeded(1)).map((i) => i.id);
    const b = buildQueue(many, new Map(), T0, 30, undefined, seeded(2)).map((i) => i.id);
    expect([...a].sort()).toEqual([...ids].sort());
    expect(a).not.toEqual(ids);
    expect(a).not.toEqual(b);
    // Lühike sessioon ei alga alati paki esimeste küsimustega.
    const firsts = new Set([1, 2, 3, 4, 5].map((s) => buildQueue(many, new Map(), T0, 5, undefined, seeded(s))[0].id));
    expect(firsts.size).toBeGreaterThan(1);
  });

  it('võrdselt ununenud kordamisküsimused segatakse, prioriteet jääb', () => {
    const peers = Array.from({ length: 12 }, (_, i) => mcq(`p${i}`));
    const crit = mcq('crit', true);
    const all = [...peers, crit];
    const st = new Map<string, ItemProgress>(all.map((i) => [i.id, seen(i, true, T0)]));
    const orders = [1, 2, 3].map((s) => buildQueue(all, st, later, 20, undefined, seeded(s)).map((i) => i.id));
    for (const o of orders) expect(o[0]).toBe('crit');
    expect(orders[0]).not.toEqual(orders[1]);
  });

  it('selgelt rohkem ununenud küsimus jääb ette sõltumata juhusest', () => {
    const old = mcq('vana');
    const recent = mcq('uuem');
    const st = new Map<string, ItemProgress>([
      ['vana', seen(old, true, T0)],
      ['uuem', seen(recent, true, new Date(T0.getTime() + 25 * DAY))]
    ]);
    for (let s = 1; s <= 10; s++) {
      expect(buildQueue([recent, old], st, later, 10, undefined, seeded(s)).map((i) => i.id)).toEqual(['vana', 'uuem']);
    }
  });

  it('queueStats loeb tähtajal ja uued', () => {
    expect(queueStats(items, stored, later)).toEqual({ due: 3, fresh: 3, nextDue: null });
  });

  it('queueStats annab varaseima järgmise kordamisaja', () => {
    const soon = new Date(T0.getTime() + 1000);
    const s = queueStats(items, stored, soon);
    expect(s.due).toBe(0);
    const dues = [...stored.values()].map((p) => p.card.due.getTime());
    expect(s.nextDue?.getTime()).toBe(Math.min(...dues));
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
