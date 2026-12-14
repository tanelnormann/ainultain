import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import { TypeConvert } from 'ts-fsrs';
import type { ItemProgress, ReviewEntry } from './types';

/**
 * Kõik andmed on ainult selles seadmes (IndexedDB). Serverit ega kontot pole.
 * Kui telefon kaob või brauser andmed kustutab, aitab ainult eksporditud varukoopia.
 */
interface StoredProgress extends Omit<ItemProgress, 'card'> {
  card: Record<string, unknown>;
}

interface KordamineDB extends DBSchema {
  progress: { key: string; value: StoredProgress };
  log: { key: number; value: ReviewEntry; indexes: { byItem: string } };
}

// Ära muuda: see on brauseris andmebaasi nimi. Uue nimega algaks kõigil edenemine nullist.
const DB_NAME = 'kordamine';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<KordamineDB>> | null = null;

function db() {
  if (!dbPromise) {
    dbPromise = openDB<KordamineDB>(DB_NAME, DB_VERSION, {
      upgrade(d) {
        d.createObjectStore('progress', { keyPath: 'itemId' });
        const log = d.createObjectStore('log', { autoIncrement: true });
        log.createIndex('byItem', 'itemId');
      }
    });
  }
  return dbPromise;
}

/** Testide jaoks: sulgeb ühenduse, et järgmine kutse avaks uue. */
export async function resetConnectionForTests() {
  if (dbPromise) (await dbPromise).close();
  dbPromise = null;
}

export function serializeProgress(p: ItemProgress): StoredProgress {
  const card = { ...p.card, due: p.card.due.toISOString(), last_review: p.card.last_review?.toISOString() };
  return { ...p, card };
}

export function deserializeProgress(s: StoredProgress): ItemProgress {
  return { ...s, card: TypeConvert.card(s.card as never) };
}

export async function loadAllProgress(): Promise<Map<string, ItemProgress>> {
  const all = await (await db()).getAll('progress');
  return new Map(all.map((s) => [s.itemId, deserializeProgress(s)]));
}

export async function saveReview(progress: ItemProgress, entry: ReviewEntry): Promise<void> {
  const tx = (await db()).transaction(['progress', 'log'], 'readwrite');
  await Promise.all([tx.objectStore('progress').put(serializeProgress(progress)), tx.objectStore('log').add(entry), tx.done]);
}

export async function loadLog(): Promise<ReviewEntry[]> {
  return (await db()).getAll('log');
}

export async function replaceAll(progress: ItemProgress[], log: ReviewEntry[]): Promise<void> {
  const tx = (await db()).transaction(['progress', 'log'], 'readwrite');
  const ps = tx.objectStore('progress');
  const ls = tx.objectStore('log');
  await ps.clear();
  await ls.clear();
  for (const p of progress) await ps.put(serializeProgress(p));
  for (const e of log) await ls.add(e);
  await tx.done;
}

export async function clearAll(): Promise<void> {
  await replaceAll([], []);
}

/** Palub brauserilt, et andmeid ei kustutataks automaatselt (kui brauser seda toetab). */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (navigator.storage?.persisted && (await navigator.storage.persisted())) return true;
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
