import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildPack, convertCsv, opsecScan, parseCsv } from '../scripts/lib/content.mjs';

const HEADER =
  'id;versioon;tyyp;teema;ohutuskriitiline;kysimus;vastus;valed_variandid;sammud;selgitus;valjas_harjutada;allikas;autor;ylevaataja;yle_vaadata_hiljemalt';
const row = (o: Record<string, string>) => {
  const base: Record<string, string> = {
    id: 'k1', versioon: '1', tyyp: 'valik', teema: 'T', ohutuskriitiline: 'ei', kysimus: 'K?', vastus: 'õige',
    valed_variandid: 'v1|v2', sammud: '', selgitus: 'S.', valjas_harjutada: '', allikas: 'avalik juhend',
    autor: 'Mari', ylevaataja: 'Jüri', yle_vaadata_hiljemalt: '2030-01-01'
  };
  const r = { ...base, ...o };
  return HEADER.split(';').map((h) => r[h]).join(';');
};
const csv = (...rows: string[]) => [HEADER, ...rows].join('\n');

describe('parseCsv', () => {
  it('jutumärgid, semikoolon, reavahetus väljas, BOM', () => {
    const rows = parseCsv('﻿a;b\n"x; y";"rida1\nrida2"\n"ta ütles ""tere""";z\n');
    expect(rows).toEqual([['a', 'b'], ['x; y', 'rida1\nrida2'], ['ta ütles "tere"', 'z']]);
  });
  it('koma kui eraldaja', () => {
    expect(parseCsv('a,b\r\n1,2')).toEqual([['a', 'b'], ['1', '2']]);
  });
});

describe('convertCsv', () => {
  it('teeb korrektsest reast küsimuse', () => {
    const { items, errors } = convertCsv(csv(row({})), { today: '2026-01-01' });
    expect(errors).toEqual([]);
    expect(items[0]).toMatchObject({ id: 'k1', type: 'mcq', answer: 'õige', distractors: ['v1', 'v2'], safetyCritical: false });
  });

  it('kahe inimese reegel: autor ja ülevaataja ei tohi olla sama', () => {
    const { errors } = convertCsv(csv(row({ ylevaataja: 'mari' })), { today: '2026-01-01' });
    expect(errors.join()).toMatch(/kahe inimese reegel/);
  });

  it('korduv id, vigane tüüp ja puuduv allikas on vead', () => {
    const { errors } = convertCsv(csv(row({}), row({ tyyp: 'muu', allikas: '' })), { today: '2026-01-01' });
    expect(errors.join('\n')).toMatch(/juba kasutusel/);
    expect(errors.join('\n')).toMatch(/tundmatu tüüp/);
    expect(errors.join('\n')).toMatch(/"allikas" on tühi/);
  });

  it('järjestusel peab olema vähemalt 3 sammu', () => {
    const { errors } = convertCsv(csv(row({ tyyp: 'jarjestus', sammud: 'a|b' })), { today: '2026-01-01' });
    expect(errors.join()).toMatch(/vähemalt 3 sammu/);
  });

  it('möödunud ülevaatuse tähtaeg on hoiatus', () => {
    const { warnings, errors } = convertCsv(csv(row({ yle_vaadata_hiljemalt: '2025-01-01' })), { today: '2026-01-01' });
    expect(errors).toEqual([]);
    expect(warnings.join()).toMatch(/möödas/);
  });

  it('AK-märge peatab teisenduse', () => {
    const { errors, items } = convertCsv(csv(row({ allikas: 'Juhend (AK)' })), { today: '2026-01-01' });
    expect(items).toEqual([]);
    expect(errors.join()).toMatch(/AK/);
  });

  it('PLACEHOLDER ei tohi sattuda päris pakki', () => {
    expect(convertCsv(csv(row({ kysimus: '[PLACEHOLDER] K?' })), { today: '2026-01-01' }).errors.join()).toMatch(/PLACEHOLDER/);
    expect(
      convertCsv(csv(row({ kysimus: '[PLACEHOLDER] K?' })), { today: '2026-01-01', placeholderPack: true }).errors
    ).toEqual([]);
  });

  it('näidispakk (content/tccc.csv) läbib kontrolli', () => {
    const meta = JSON.parse(readFileSync('content/tccc.meta.json', 'utf8'));
    const { items, errors } = convertCsv(readFileSync('content/tccc.csv', 'utf8'), { placeholderPack: meta.placeholder });
    expect(errors).toEqual([]);
    expect(items.length).toBeGreaterThanOrEqual(10);
    expect(meta.placeholder).toBe(true);
    for (const item of items) expect(item.question).toMatch(/^\[PLACEHOLDER\]/);
    const pack = buildPack(meta, items, '2026-01-01T00:00:00Z');
    expect(pack.placeholder).toBe(true);
  });
});

describe('opsecScan', () => {
  it('hoiatab sageduste, kuupäevade ja koordinaatide eest', () => {
    expect(opsecScan('kanal 45,250 MHz').warnings).toHaveLength(1);
    expect(opsecScan('õppus 14.03.2026').warnings).toHaveLength(1);
    expect(opsecScan('punkt 35V MF 1234567890').warnings).toHaveLength(1);
    expect(opsecScan('tavaline tekst').warnings).toHaveLength(0);
  });
});
