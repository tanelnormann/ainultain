import { describe, expect, it } from 'vitest';
import { answerHit, buildCountUrl, count, enqueue, MAX_QUEUE, readQueue, takeQueue } from '../src/lib/counter';

describe('buildCountUrl', () => {
  it('tühi või vigane kood: päringut ei tehta', () => {
    expect(buildCountUrl('', '/')).toBeNull();
    expect(buildCountUrl('TO FILL IN', '/')).toBeNull();
    expect(buildCountUrl('evil.com/x', '/')).toBeNull();
  });

  it('lehe vaatamine', () => {
    const url = new URL(buildCountUrl('kordamine', '/', { title: 'Kordamine' })!);
    expect(url.origin).toBe('https://kordamine.goatcounter.com');
    expect(url.pathname).toBe('/count');
    expect(url.searchParams.get('p')).toBe('/');
    expect(url.searchParams.get('t')).toBe('Kordamine');
    expect(url.searchParams.has('e')).toBe(false);
    expect(url.searchParams.get('rnd')).toBeTruthy();
  });

  it('sündmus ja robot', () => {
    const url = new URL(buildCountUrl('kordamine', 'valdkond-side', { event: true, bot: true })!);
    expect(url.searchParams.get('e')).toBe('true');
    expect(url.searchParams.get('b')).toBe('153');
  });

  it('saadab ainult lubatud välju', () => {
    const url = new URL(buildCountUrl('kordamine', '/', { title: 'x', event: true, bot: true })!);
    expect([...url.searchParams.keys()].sort()).toEqual(['b', 'e', 'p', 'rnd', 't']);
  });
});

describe('count', () => {
  it('ei viska viga ka siis, kui brauserit pole', () => {
    expect(() => count('/')).not.toThrow();
  });
});

function memStore() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k)
  };
}

describe('answerHit', () => {
  it('õige ja vale: ainult id, tulemus ja küsimuse algus', () => {
    expect(answerHit('rs-042', true, 'Mis on  KORDA?')).toEqual({ p: 'oige/rs-042', t: 'Mis on KORDA?', e: true });
    expect(answerHit('asm-001', false, 'K?').p).toBe('vale/asm-001');
  });

  it('pikk küsimus lühendatakse', () => {
    const t = answerHit('x', true, 'a'.repeat(200)).t!;
    expect(t.length).toBe(90);
    expect(t.endsWith('…')).toBe(true);
  });
});

describe('võrguta järjekord', () => {
  it('lisab, loeb ja tühjendab', () => {
    const s = memStore();
    enqueue(s, { p: '/' });
    enqueue(s, { p: 'vale/rs-1', e: true });
    expect(readQueue(s)).toHaveLength(2);
    expect(takeQueue(s).map((h) => h.p)).toEqual(['/', 'vale/rs-1']);
    expect(readQueue(s)).toEqual([]);
  });

  it('hoiab ainult viimased MAX_QUEUE sündmust', () => {
    const s = memStore();
    for (let i = 0; i < MAX_QUEUE + 5; i++) enqueue(s, { p: `oige/${i}` });
    const q = readQueue(s);
    expect(q).toHaveLength(MAX_QUEUE);
    expect(q[0].p).toBe('oige/5');
  });

  it('rikutud salvestus ei viska viga', () => {
    const s = memStore();
    s.setItem('kordamine.loendur', '{katki');
    expect(readQueue(s)).toEqual([]);
    s.setItem('kordamine.loendur', '[1, {"p": "/"}, null]');
    expect(readQueue(s)).toEqual([{ p: '/' }]);
  });
});
