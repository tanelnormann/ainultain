import { State } from 'ts-fsrs';
import { currentProgress, isDue, recallProbability } from './scheduler';
import type { Item, ItemProgress } from './types';

/**
 * - notStarted: ühtegi küsimust pole nähtud
 * - due: vähemalt ühe küsimuse kordamise aeg on käes
 * - learning: nähtud, aga pole veel kinnistunud ja kordamise aeg pole käes (tavaline seis pärast esimest korda)
 * - fresh: kõik nähtud, kinnistunud ja värskelt meeles
 */
export type ReadinessLevel = 'fresh' | 'learning' | 'due' | 'notStarted';

export interface TopicReadiness {
  topic: string;
  total: number;
  seen: number;
  due: number;
  /** Keskmine meenumise tõenäosus (0–1), nägemata küsimused lähevad arvesse nullina. */
  recall: number;
  level: ReadinessLevel;
}

/** Piir, millest alates öeldakse "teadmised värsked". */
export const FRESH_THRESHOLD = 0.85;

/**
 * Valmisolek teemade kaupa. Põhineb FSRS-i meenumise tõenäosusel, mitte punktidel.
 * "Värske" eeldab, et iga küsimus on vähemalt korra hiljem uuesti õigesti vastatud
 * (FSRS-i olek Review), et esimene kokkupuude ei näeks välja nagu kinnistunud teadmine.
 * NB: see näitab ainult teadmiste värskust, mitte käelist oskust.
 */
export function topicReadiness(items: Item[], stored: Map<string, ItemProgress>, now: Date): TopicReadiness[] {
  const byTopic = new Map<string, Item[]>();
  for (const item of items) {
    const list = byTopic.get(item.topic) ?? [];
    list.push(item);
    byTopic.set(item.topic, list);
  }
  const result: TopicReadiness[] = [];
  for (const [topic, list] of byTopic) {
    let seen = 0;
    let due = 0;
    let learning = 0; // äsja nähtud või valesti vastatud, pole veel kinnistunud
    let sum = 0;
    for (const item of list) {
      const raw = stored.get(item.id);
      const r = recallProbability(item, raw, now);
      if (r > 0) {
        seen++;
        const p = currentProgress(item, raw, now);
        if (isDue(p, now)) due++;
        if (p.card.state !== State.Review) learning++;
      }
      sum += r;
    }
    const recall = list.length ? sum / list.length : 0;
    let level: ReadinessLevel;
    if (seen === 0) level = 'notStarted';
    else if (due > 0) level = 'due';
    else if (seen === list.length && learning === 0 && recall >= FRESH_THRESHOLD) level = 'fresh';
    else level = 'learning';
    result.push({ topic, total: list.length, seen, due, recall, level });
  }
  return result;
}

export const LEVEL_LABEL: Record<ReadinessLevel, string> = {
  fresh: 'Teadmised värsked',
  learning: 'Õpid',
  due: 'Aeg korrata',
  notStarted: 'Alustamata'
};
