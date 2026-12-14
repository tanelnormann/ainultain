import { describe, expect, it } from 'vitest';
import { buildCountUrl, count } from '../src/lib/counter';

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
