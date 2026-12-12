import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from 'ts-fsrs';
import type { Item, ItemProgress, Outcome, ReviewEntry } from './types';

/**
 * Soovitud meenumismäär: kui suure tõenäosusega peaksid asja kordamise hetkel veel mäletama.
 * Ohutuskriitiline sisu (žgutt, MARCH, relvaohutus) tuleb sagedamini ette.
 * Kõrgem määr tõstab kordamiste arvu mittelineaarselt, seepärast mitte üle 0,95.
 */
export const RETENTION_SAFETY_CRITICAL = 0.93;
export const RETENTION_DEFAULT = 0.8;

const schedulers = {
  safety: fsrs(generatorParameters({ request_retention: RETENTION_SAFETY_CRITICAL, enable_fuzz: true })),
  normal: fsrs(generatorParameters({ request_retention: RETENTION_DEFAULT, enable_fuzz: true }))
};

/** Fuzz-ita variant testide jaoks, et tulemused oleksid korratavad. */
const testSchedulers = {
  safety: fsrs(generatorParameters({ request_retention: RETENTION_SAFETY_CRITICAL, enable_fuzz: false })),
  normal: fsrs(generatorParameters({ request_retention: RETENTION_DEFAULT, enable_fuzz: false }))
};

function schedulerFor(item: Pick<Item, 'safetyCritical'>, deterministic = false) {
  const set = deterministic ? testSchedulers : schedulers;
  return item.safetyCritical ? set.safety : set.normal;
}

/**
 * Teisendab vastamise tulemuse FSRS-i hindeks.
 * - Mälukaart: kasutaja enda hinnang.
 * - Valik/järjestus: vale = Again (tuleb varsti uuesti), õige = Good.
 *   Kui kasutaja polnud kindel või arvas, siis Hard: vastus oli õige, aga mälu habras.
 */
export function outcomeToRating(outcome: Outcome): Grade {
  if (outcome.kind === 'self') return outcome.grade as Grade;
  if (!outcome.correct) return Rating.Again;
  if (outcome.confidence === 'unsure' || outcome.confidence === 'guess') return Rating.Hard;
  return Rating.Good;
}

export function newProgress(item: Item, now: Date): ItemProgress {
  return { itemId: item.id, itemVersion: item.version, card: createEmptyCard(now), confidentError: false };
}

/**
 * Tagastab kehtiva oleku. Kui küsimuse versioon on muutunud (õige vastus muutus),
 * alustatakse selle kordamist otsast.
 */
export function currentProgress(item: Item, stored: ItemProgress | undefined, now: Date): ItemProgress {
  if (!stored || stored.itemVersion !== item.version) return newProgress(item, now);
  return stored;
}

export function review(
  item: Item,
  progress: ItemProgress,
  outcome: Outcome,
  now: Date,
  opts: { deterministic?: boolean } = {}
): { progress: ItemProgress; entry: ReviewEntry } {
  const rating = outcomeToRating(outcome);
  const result = schedulerFor(item, opts.deterministic).next(progress.card, now, rating);
  const correct = outcome.kind === 'checked' ? outcome.correct : null;
  const confidence = outcome.kind === 'checked' ? outcome.confidence : undefined;
  const confidentError = outcome.kind === 'checked' && !outcome.correct && outcome.confidence === 'sure';
  return {
    progress: {
      itemId: item.id,
      itemVersion: item.version,
      card: result.card,
      confidentError
    },
    entry: {
      itemId: item.id,
      itemVersion: item.version,
      at: now.toISOString(),
      rating,
      correct,
      ...(confidence ? { confidence } : {})
    }
  };
}

/** Tõenäosus, et kasutaja mäletab seda praegu (0–1). Nägemata küsimus = 0. */
export function recallProbability(item: Item, progress: ItemProgress | undefined, now: Date): number {
  if (!progress || progress.itemVersion !== item.version || progress.card.state === State.New) return 0;
  return schedulerFor(item).get_retrievability(progress.card, now, false);
}

export function isDue(progress: ItemProgress, now: Date): boolean {
  return progress.card.due.getTime() <= now.getTime();
}

export function isNew(progress: ItemProgress): boolean {
  return progress.card.state === State.New;
}

export type { Card };
