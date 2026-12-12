import { currentProgress, isDue, isNew, recallProbability } from './scheduler';
import type { Item, ItemProgress } from './types';

/** Sessiooni pikkus minutites -> umbes mitu küsimust (u 20–25 s küsimuse kohta). */
export const SESSION_SIZES: Record<2 | 5 | 10, number> = { 2: 5, 5: 12, 10: 25 };

export interface QueueStats {
  due: number;
  fresh: number;
}

/**
 * Koostab tänase kordamisjärjekorra:
 * 1. kordamist vajavad küsimused (kindlalt valesti vastatud ees, siis ohutuskriitilised,
 *    siis need, mis on kõige tõenäolisemalt ununenud);
 * 2. ülejäänud kohad täidetakse uute küsimustega (paki järjekorras).
 */
export function buildQueue(
  items: Item[],
  stored: Map<string, ItemProgress>,
  now: Date,
  size: number,
  topic?: string
): Item[] {
  const pool = topic ? items.filter((i) => i.topic === topic) : items;
  const due: { item: Item; p: ItemProgress; r: number }[] = [];
  const fresh: Item[] = [];
  for (const item of pool) {
    const p = currentProgress(item, stored.get(item.id), now);
    if (isNew(p)) fresh.push(item);
    else if (isDue(p, now)) due.push({ item, p, r: recallProbability(item, p, now) });
  }
  due.sort((a, b) => {
    if (a.p.confidentError !== b.p.confidentError) return a.p.confidentError ? -1 : 1;
    if (a.item.safetyCritical !== b.item.safetyCritical) return a.item.safetyCritical ? -1 : 1;
    return a.r - b.r;
  });
  return [...due.map((d) => d.item), ...fresh].slice(0, size);
}

export function queueStats(items: Item[], stored: Map<string, ItemProgress>, now: Date): QueueStats {
  let due = 0;
  let fresh = 0;
  for (const item of items) {
    const p = currentProgress(item, stored.get(item.id), now);
    if (isNew(p)) fresh++;
    else if (isDue(p, now)) due++;
  }
  return { due, fresh };
}

/**
 * Valesti vastatud küsimus tuleb samas sessioonis uuesti ette, aga mitte kohe:
 * see lisatakse järjekorra lõppu. Iga küsimus kordub sessioonis ühe korra,
 * nii et vead ei blokeeri kunagi edasiminekut.
 */
export function requeueIfWrong(queue: Item[], item: Item, wrong: boolean, alreadyRequeued: Set<string>): Item[] {
  if (!wrong || alreadyRequeued.has(item.id)) return queue;
  alreadyRequeued.add(item.id);
  return [...queue, item];
}
