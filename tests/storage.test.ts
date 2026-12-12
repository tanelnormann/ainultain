import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { newProgress, review } from '../src/lib/scheduler';
import { clearAll, loadAllProgress, loadLog, resetConnectionForTests, saveReview } from '../src/lib/storage';
import { mcq, T0 } from './helpers';

describe('IndexedDB salvestus', () => {
  beforeEach(async () => {
    await resetConnectionForTests();
    await clearAll();
  });

  it('salvestab ja loeb edenemise koos kuupäevadega', async () => {
    const item = mcq('a');
    const { progress, entry } = review(item, newProgress(item, T0), { kind: 'checked', correct: true }, T0);
    await saveReview(progress, entry);
    await resetConnectionForTests();
    const loaded = (await loadAllProgress()).get('a')!;
    expect(loaded.card.due).toBeInstanceOf(Date);
    expect(loaded.card.due.getTime()).toBe(progress.card.due.getTime());
    expect(await loadLog()).toHaveLength(1);
  });
});
