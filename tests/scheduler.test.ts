import { describe, expect, it } from 'vitest';
import { Rating, State } from 'ts-fsrs';
import { currentProgress, newProgress, outcomeToRating, recallProbability, review } from '../src/lib/scheduler';
import type { Item, ItemProgress, Outcome } from '../src/lib/types';
import { DAY, mcq, T0 } from './helpers';

const good: Outcome = { kind: 'checked', correct: true, confidence: 'sure' };
const wrong: Outcome = { kind: 'checked', correct: false };

/** Vastab järjest õigesti, iga kord kordamise tähtajal. Tagastab viimase oleku. */
function answerOnTime(item: Item, times: number): ItemProgress {
  let p = newProgress(item, T0);
  let now = T0;
  for (let i = 0; i < times; i++) {
    p = review(item, p, good, now, { deterministic: true }).progress;
    now = p.card.due;
  }
  return p;
}

describe('outcomeToRating', () => {
  it('vale vastus on alati Again', () => {
    expect(outcomeToRating({ kind: 'checked', correct: false, confidence: 'sure' })).toBe(Rating.Again);
    expect(outcomeToRating({ kind: 'checked', correct: false })).toBe(Rating.Again);
  });
  it('õige ja kindel on Good, õige aga ebakindel või arvatud on Hard', () => {
    expect(outcomeToRating({ kind: 'checked', correct: true })).toBe(Rating.Good);
    expect(outcomeToRating({ kind: 'checked', correct: true, confidence: 'sure' })).toBe(Rating.Good);
    expect(outcomeToRating({ kind: 'checked', correct: true, confidence: 'unsure' })).toBe(Rating.Hard);
    expect(outcomeToRating({ kind: 'checked', correct: true, confidence: 'guess' })).toBe(Rating.Hard);
  });
  it('mälukaardi enesehinnang läheb otse läbi', () => {
    expect(outcomeToRating({ kind: 'self', grade: 1 })).toBe(Rating.Again);
    expect(outcomeToRating({ kind: 'self', grade: 4 })).toBe(Rating.Easy);
  });
});

describe('review', () => {
  it('ohutuskriitiline sisu tuleb sagedamini ette kui tavaline', () => {
    const critical = answerOnTime(mcq('a', true), 4);
    const normal = answerOnTime(mcq('b', false), 4);
    expect(critical.card.scheduled_days).toBeGreaterThan(0);
    expect(critical.card.scheduled_days).toBeLessThan(normal.card.scheduled_days);
  });

  it('vale vastus toob küsimuse tagasi vähem kui päeva pärast', () => {
    const item = mcq('a');
    const learned = answerOnTime(item, 3);
    const now = learned.card.due;
    const after = review(item, learned, wrong, now, { deterministic: true }).progress;
    expect(after.card.due.getTime() - now.getTime()).toBeLessThan(DAY);
    expect(after.card.lapses).toBe(1);
  });

  it('õigete vastuste korral vahed kasvavad', () => {
    const item = mcq('a');
    let p = newProgress(item, T0);
    let now = T0;
    const gaps: number[] = [];
    for (let i = 0; i < 5; i++) {
      p = review(item, p, good, now, { deterministic: true }).progress;
      gaps.push(p.card.due.getTime() - now.getTime());
      now = p.card.due;
    }
    for (let i = 1; i < gaps.length; i++) expect(gaps[i]).toBeGreaterThan(gaps[i - 1]);
  });

  it('kindlalt antud vale vastus märgitakse eraldi', () => {
    const item = mcq('a', true);
    const p0 = newProgress(item, T0);
    expect(review(item, p0, { kind: 'checked', correct: false, confidence: 'sure' }, T0).progress.confidentError).toBe(true);
    expect(review(item, p0, { kind: 'checked', correct: false, confidence: 'guess' }, T0).progress.confidentError).toBe(false);
    expect(review(item, p0, good, T0).progress.confidentError).toBe(false);
  });

  it('kirjutab logisse hinde ja vastuse õigsuse', () => {
    const item = mcq('a');
    const { entry } = review(item, newProgress(item, T0), wrong, T0);
    expect(entry).toMatchObject({ itemId: 'a', itemVersion: 1, rating: Rating.Again, correct: false, at: T0.toISOString() });
  });
});

describe('versioonid ja meenumise tõenäosus', () => {
  it('uus versioon alustab kordamist otsast', () => {
    const item = mcq('a');
    const learned = answerOnTime(item, 3);
    const v2 = { ...item, version: 2 };
    const p = currentProgress(v2, learned, T0);
    expect(p.card.state).toBe(State.New);
    expect(p.itemVersion).toBe(2);
  });

  it('nägemata küsimuse meenumise tõenäosus on 0 ja aja jooksul see langeb', () => {
    const item = mcq('a');
    expect(recallProbability(item, undefined, T0)).toBe(0);
    const p = answerOnTime(item, 3);
    const soon = recallProbability(item, p, new Date(p.card.last_review!.getTime() + DAY));
    const later = recallProbability(item, p, new Date(p.card.last_review!.getTime() + 60 * DAY));
    expect(soon).toBeGreaterThan(later);
    expect(soon).toBeLessThanOrEqual(1);
    expect(later).toBeGreaterThan(0);
  });
});
