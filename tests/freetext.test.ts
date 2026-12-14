import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { convertCsv, parseKeyParts } from '../scripts/lib/content.mjs';
import { checkFreeText, tokenize } from '../src/lib/freetext';

const CALL = parseKeyParts('HOTEL VICTOR ÜHEKSA | ECHO MIKE ÜKS | KUULDEL');

describe('tokenize', () => {
  it('väiketähed, kirjavahemärgid ja täpitähed ei loe, numbrid on sõnad', () => {
    expect(tokenize('SIIN Echo-Mike 1, KUULDEL!')).toEqual(['siin', 'echo', 'mike', 'uks', 'kuuldel']);
    expect(tokenize('BK2')).toEqual(['bk', 'kaks']);
    expect(tokenize('1430')).toEqual(['uks', 'neli', 'kolm', 'null']);
    expect(tokenize('Õnne Ärni Šahh')).toEqual(['onne', 'arni', 'sahh']);
  });
});

describe('checkFreeText', () => {
  it('kõik osad õiges järjekorras = õige, ka lisasõnadega', () => {
    const r = checkFreeText('Hotel Victor üheksa, SIIN Echo Mike üks, KUULDEL', CALL);
    expect(r.correct).toBe(true);
    expect(r.parts.map((p) => p.status)).toEqual(['ok', 'ok', 'ok']);
    expect(checkFreeText('hotel victor 9 siin echo mike 1 kuuldel', CALL).correct).toBe(true);
  });

  it('lubab pikemas sõnas trükivea ja puuduva täpi', () => {
    expect(checkFreeText('Hotel Viktor uheksa, Echo Mike uks, KUULDLE', CALL).correct).toBe(true);
  });

  it('numbrites ja lühikestes sõnades trükiviga ei lubata', () => {
    const r = checkFreeText('Hotel Victor kaheksa, Echo Mike üks, KUULDEL', CALL);
    expect(r.correct).toBe(false);
    expect(r.parts[0].status).toBe('missing');
    expect(checkFreeText('SAIN', parseKeyParts('SIIN')).correct).toBe(false);
  });

  it('vahetatud kutsungid: osa on vales kohas', () => {
    const r = checkFreeText('Echo Mike üks, SIIN Hotel Victor üheksa, KUULDEL', CALL);
    expect(r.correct).toBe(false);
    expect(r.parts.filter((p) => p.status === 'misplaced')).toHaveLength(1);
    expect(r.parts[2].status).toBe('ok');
  });

  it('puuduv osa', () => {
    const r = checkFreeText('Hotel Victor üheksa, SIIN Echo Mike üks', CALL);
    expect(r.parts.map((p) => p.status)).toEqual(['ok', 'ok', 'missing']);
  });

  it('korduv osa peab esinema mitu korda', () => {
    const parts = parseKeyParts('VIIELE | VIIELE | KÕIK');
    expect(checkFreeText('viiele viiele kõik', parts).correct).toBe(true);
    expect(checkFreeText('viiele kõik', parts).parts.map((p) => p.status)).toEqual(['ok', 'missing', 'ok']);
  });

  it('lubatud kujud kaldkriipsuga', () => {
    const parts = parseKeyParts('HÄÄLDAN | JULIETT/JULIET | ÕNNE');
    expect(checkFreeText('häädan juliet õnne', parts).correct).toBe(true);
  });

  it('keelatud sõna teeb vastuse valeks', () => {
    const parts = parseKeyParts('ÜTLE UUESTI | KUULDEL');
    const r = checkFreeText('KORDA, ütle uuesti, KUULDEL', parts, ['KORDA']);
    expect(r.correct).toBe(false);
    expect(r.forbiddenFound).toEqual(['KORDA']);
    // keelatud sõna otsitakse täpselt
    expect(checkFreeText('kord ütle uuesti kuuldel', parts, ['KORDA']).forbiddenFound).toEqual([]);
  });

  it('tühi vastus', () => {
    const r = checkFreeText('  ,. ', CALL);
    expect(r.empty).toBe(true);
    expect(r.correct).toBe(false);
  });
});

describe('sisutabelite vaba vastuse küsimused', () => {
  const files = readdirSync('content').filter((f) => f.endsWith('.csv'));
  const items = files.flatMap((f) => convertCsv(readFileSync(`content/${f}`, 'utf8')).items).filter((i) => i.type === 'freetext');

  it('pakis on vaba vastuse küsimusi', () => {
    expect(items.length).toBeGreaterThan(0);
  });

  it.each(items.map((i) => [i.id, i]))('%s: näidisvastus läbib oma kontrolli', (_id, item) => {
    const r = checkFreeText(item.answer, item.keyParts, item.forbidden);
    expect(r.forbiddenFound).toEqual([]);
    expect(r.parts.filter((p) => p.status !== 'ok')).toEqual([]);
    expect(r.correct).toBe(true);
  });
});
