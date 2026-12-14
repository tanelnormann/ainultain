import { describe, expect, it } from 'vitest';
import { buildReportMailto } from '../src/lib/report';
import { card, mcq, ordering } from './helpers';

const TO = 'tanel.normann+KLkordamine@gmail.com';

function parse(link: string) {
  const [to, query] = link.slice('mailto:'.length).split('?');
  const params = new URLSearchParams(query.replace(/\+/g, '%2B'));
  return { to, subject: params.get('subject')!, body: params.get('body')! };
}

describe('buildReportMailto', () => {
  it('kontaktita või vigase kontaktiga linki ei tehta', () => {
    expect(buildReportMailto({ contact: '', item: mcq('a'), correct: true })).toBeNull();
    expect(buildReportMailto({ contact: 'TO FILL IN', item: mcq('a'), correct: true })).toBeNull();
    expect(buildReportMailto({ contact: 'x@y.ee?bcc=z@w.ee', item: mcq('a'), correct: true })).toBeNull();
  });

  it('valesti vastatud valikküsimus: pakk, tähis, küsimus, õige ja minu vastus', () => {
    const link = buildReportMailto({ contact: TO, item: mcq('rs-001'), packTitle: 'Raadioside', correct: false, given: 'v1' })!;
    const { to, subject, body } = parse(link);
    expect(to).toBe(TO);
    expect(subject).toBe('Ainult Ain: viga küsimuses rs-001');
    expect(body).toContain('Pakk: Raadioside');
    expect(body).toContain('Tähis: rs-001 v1');
    expect(body).toContain('Küsimus: K?');
    expect(body).toContain('Õige vastus: õige');
    expect(body).toContain('Minu vastus: v1');
    expect(body).toContain('Tulemus: vastasin valesti');
    expect(body).toContain('\r\n');
  });

  it('õige vastuse korral minu vastust ei lisata', () => {
    const { body } = parse(buildReportMailto({ contact: TO, item: mcq('a'), correct: true, given: 'õige' })!);
    expect(body).not.toContain('Minu vastus');
    expect(body).toContain('Tulemus: vastasin õigesti');
  });

  it('järjestus ja mälukaart', () => {
    const o = parse(buildReportMailto({ contact: TO, item: ordering('o'), correct: false, given: '1. b; 2. a; 3. c' })!);
    expect(o.body).toContain('Õige vastus: 1. a; 2. b; 3. c');
    expect(o.body).toContain('Minu vastus: 1. b; 2. a; 3. c');
    const c = parse(buildReportMailto({ contact: TO, item: card('c'), correct: null })!);
    expect(c.body).toContain('Õige vastus: V');
    expect(c.body).toContain('Tulemus: mälukaart');
  });

  it('pikk tekst lühendatakse', () => {
    const item = { ...mcq('a'), question: 'x'.repeat(2000) };
    const link = buildReportMailto({ contact: TO, item, correct: true })!;
    expect(link.length).toBeLessThan(2000);
  });
});
