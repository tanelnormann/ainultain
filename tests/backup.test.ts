import { describe, expect, it } from 'vitest';
import { BackupError, makeBackup, parseBackup } from '../src/lib/backup';
import { newProgress, review } from '../src/lib/scheduler';
import { mcq, T0 } from './helpers';

describe('varukoopia', () => {
  it('eksport ja import annavad sama tulemuse', () => {
    const item = mcq('a', true);
    const { progress, entry } = review(item, newProgress(item, T0), { kind: 'checked', correct: false, confidence: 'sure' }, T0);
    const text = JSON.stringify(makeBackup([progress], [entry], T0));
    const back = parseBackup(text);
    expect(back.progress).toHaveLength(1);
    expect(back.progress[0].card.due.getTime()).toBe(progress.card.due.getTime());
    expect(back.progress[0].card.stability).toBe(progress.card.stability);
    expect(back.progress[0].confidentError).toBe(true);
    expect(back.log).toEqual([entry]);
  });

  it('lükkab tagasi võõra või vigase faili', () => {
    expect(() => parseBackup('ei ole json')).toThrow(BackupError);
    expect(() => parseBackup('{"format":"muu"}')).toThrow(BackupError);
    expect(() => parseBackup(JSON.stringify({ format: 'kordamine-varukoopia', version: 99, progress: [], log: [] }))).toThrow(
      /uuema/
    );
    expect(() =>
      parseBackup(JSON.stringify({ format: 'kordamine-varukoopia', version: 1, progress: [{ itemId: 'x' }], log: [] }))
    ).toThrow(BackupError);
  });
});
