import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildPack, checkPacks, convertCsv, opsecScan, parseCsv } from '../scripts/lib/content.mjs';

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

  it('vaba vastus: näidisvastus, võtmeosad ja keelatud sõnad', () => {
    const h = `${HEADER};votmesonad`;
    const r = (o: Record<string, string>) => `${row({ tyyp: 'vaba', valed_variandid: 'KORDA', ...o })};${o.votmesonad ?? ''}`;
    const { items, errors } = convertCsv(
      [h, r({ vastus: 'A SIIN B, KUULDEL', votmesonad: 'A | B/BEE | KUULDEL' })].join('\n'),
      { today: '2026-01-01' }
    );
    expect(errors).toEqual([]);
    expect(items[0]).toMatchObject({
      type: 'freetext',
      answer: 'A SIIN B, KUULDEL',
      keyParts: [['A'], ['B', 'BEE'], ['KUULDEL']],
      forbidden: ['KORDA']
    });
    const bad = convertCsv([h, r({ vastus: '', votmesonad: '' })].join('\n'), { today: '2026-01-01' });
    expect(bad.errors.join()).toMatch(/näidisvastus/);
    expect(bad.errors.join()).toMatch(/votmesonad/);
  });

  it('veerg votmesonad võib vanemast tabelist puududa', () => {
    expect(convertCsv(csv(row({})), { today: '2026-01-01' }).errors).toEqual([]);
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

  it('"OOTAB ÜLEVAATUST" ülevaataja veerus märgib küsimuse ülevaatamata', () => {
    const { items, errors } = convertCsv(csv(row({ ylevaataja: 'OOTAB ÜLEVAATUST' }), row({ id: 'k2' })), {
      today: '2026-01-01'
    });
    expect(errors).toEqual([]);
    expect(items[0].reviewPending).toBe(true);
    expect(items[1].reviewPending).toBe(false);
    expect(buildPack({ id: 'p', title: 'P' }, items).reviewPending).toBe(true);
    expect(buildPack({ id: 'p', title: 'P' }, [items[1]]).reviewPending).toBe(false);
  });

  it('valede_selgitused: iga vale variandi kohta üks selgitus samas järjekorras', () => {
    const H = HEADER.replace('valed_variandid;', 'valed_variandid;valede_selgitused;');
    const r = (notes: string, o: Record<string, string> = {}) => {
      const c = row(o).split(';');
      c.splice(8, 0, notes);
      return c.join(';');
    };
    const ok = convertCsv([H, r('miks v1|miks v2')].join('\n'), { today: '2026-01-01' });
    expect(ok.errors).toEqual([]);
    expect(ok.items[0].whyWrong).toEqual({ v1: 'miks v1', v2: 'miks v2' });

    const none = convertCsv([H, r('')].join('\n'), { today: '2026-01-01' });
    expect(none.errors).toEqual([]);
    expect(none.items[0].whyWrong).toBeUndefined();

    expect(convertCsv([H, r('ainult üks')].join('\n'), { today: '2026-01-01' }).errors.join()).toMatch(/1 selgitust, aga 2/);
    expect(convertCsv([H, r('miks v1|')].join('\n'), { today: '2026-01-01' }).errors.join()).toMatch(/tühi/);
    expect(
      convertCsv([H, r('x|y', { tyyp: 'kaart', vastus: 'V', valed_variandid: '' })].join('\n'), { today: '2026-01-01' }).errors.join()
    ).toMatch(/ainult valikküsimusele/);
  });

  it('vana tabel ilma valede_selgitused veeruta töötab edasi', () => {
    expect(convertCsv(csv(row({})), { today: '2026-01-01' }).errors).toEqual([]);
  });

  it('TCCC pakk (content/tccc.csv) läbib kontrolli ja on märgitud ülevaatust ootavaks', () => {
    const meta = JSON.parse(readFileSync('content/tccc.meta.json', 'utf8'));
    const { items, errors } = convertCsv(readFileSync('content/tccc.csv', 'utf8'), { placeholderPack: meta.placeholder });
    expect(errors).toEqual([]);
    expect(meta.placeholder).toBe(false);
    expect(items.length).toBeGreaterThanOrEqual(40);
    expect(items.length).toBeLessThanOrEqual(80);
    // Kõik kolm harjutusetüüpi on kasutusel ja ohutuskriitilisi küsimusi on.
    expect(new Set(items.map((i) => i.type))).toEqual(new Set(['flashcard', 'mcq', 'ordering']));
    expect(items.some((i) => i.safetyCritical)).toBe(true);
    // Iga valikküsimuse iga vale variandi kohta on „Miks?“ selgitus.
    for (const i of items) if (i.type === 'mcq') expect(Object.keys(i.whyWrong ?? {})).toEqual(i.distractors);
    for (const item of items) {
      // Iga küsimus viitab allikale. Kuni meditsiiniline ülevaatus on tegemata, peab see olema näha.
      expect(item.source.length).toBeGreaterThan(10);
      if (item.reviewPending) expect(item.reviewer).toMatch(/^ootab/i);
    }
    const pack = buildPack(meta, items, '2026-01-01T00:00:00Z');
    expect(pack.placeholder).toBe(false);
    if (items.some((i) => i.reviewPending)) expect(meta.description).toMatch(/ÜLEVAATUST/);
    expect(pack.area).toBe('Meditsiin');
    expect(pack.reviewNotice).toMatch(/ülevaatust/i);
  });

  it('raadioside pakk (content/raadioside.csv) läbib kontrolli ja on kontrollituks märgitud', () => {
    const meta = JSON.parse(readFileSync('content/raadioside.meta.json', 'utf8'));
    const { items, errors } = convertCsv(readFileSync('content/raadioside.csv', 'utf8'), {
      placeholderPack: meta.placeholder
    });
    expect(errors).toEqual([]);
    expect(items).toHaveLength(99);
    expect(items.every((i) => i.id.startsWith('rs-'))).toBe(true);
    expect(items.filter((i) => i.type === 'freetext')).toHaveLength(10);
    expect(items.some((i) => i.reviewPending)).toBe(false);
    for (const item of items) expect(item.source.length).toBeGreaterThan(10);
    for (const i of items) if (i.type === 'mcq') expect(Object.keys(i.whyWrong ?? {})).toEqual(i.distractors);
    // Ülevaataja otsus: "korda" palve on ÜTLE UUESTI, KORDA on vale vastus.
    const sayAgain = items.find((i) => i.id === 'rs-kor-ytle-uuesti');
    expect(sayAgain && 'answer' in sayAgain && sayAgain.answer).toMatch(/^ÜTLE UUESTI/);
    const pack = buildPack(meta, items, '2026-01-01T00:00:00Z');
    expect(pack.area).toBe('Side');
    expect(pack.reviewPending).toBe(false);
  });

  it('kaardilugemise pakk (content/kaardilugemine.csv) läbib kontrolli ja on kontrollituks märgitud', () => {
    const meta = JSON.parse(readFileSync('content/kaardilugemine.meta.json', 'utf8'));
    const { items, errors } = convertCsv(readFileSync('content/kaardilugemine.csv', 'utf8'), {
      placeholderPack: meta.placeholder
    });
    expect(errors).toEqual([]);
    expect(items).toHaveLength(147);
    expect(items.every((i) => i.id.startsWith('kl-'))).toBe(true);
    expect(items.filter((i) => i.type === 'freetext')).toHaveLength(2);
    expect(items.some((i) => i.reviewPending)).toBe(false);
    for (const item of items) expect(item.source.length).toBeGreaterThan(10);
    // Numbrilised variandid ("5", "10") järjestab JS objektis ise ümber, seepärast võrdle sorteeritult.
    for (const i of items)
      if (i.type === 'mcq') expect(Object.keys(i.whyWrong ?? {}).sort()).toEqual([...i.distractors].sort());
    // Ülevaatusel eemaldatud read ei tohi tagasi tulla.
    for (const id of ['kl-mk-amet', 'kl-lm-loikevahe-kv', 'kl-mg-tallinn-ruut', 'kl-ik-kell', 'kl-ik-altar']) {
      expect(items.find((i) => i.id === id)).toBeUndefined();
    }
    expect(meta.description).toMatch(new RegExp(`^${items.length} küsimust`));
    const pack = buildPack(meta, items, '2026-01-01T00:00:00Z');
    expect(pack.area).toBe('Kaardilugemine');
    expect(pack.reviewPending).toBe(false);
  });

  it('kõikide pakkide küsimuste id-d on unikaalsed', () => {
    const packs = ['tccc', 'raadioside', 'kaardilugemine'].map((name) => {
      const meta = JSON.parse(readFileSync(`content/${name}.meta.json`, 'utf8'));
      return buildPack(meta, convertCsv(readFileSync(`content/${name}.csv`, 'utf8')).items);
    });
    expect(checkPacks(packs)).toEqual([]);
  });

  it('checkPacks leiab korduva paki id ja küsimuse id', () => {
    const a = { id: 'a', items: [{ id: 'x' }] };
    const b = { id: 'a', items: [{ id: 'x' }, { id: 'y' }] };
    expect(checkPacks([a, b])).toHaveLength(2);
    expect(checkPacks([a, { id: 'b', items: [{ id: 'y' }] }])).toEqual([]);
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
