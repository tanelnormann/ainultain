import { deserializeProgress, serializeProgress } from './storage';
import type { ItemProgress, ReviewEntry } from './types';

export const BACKUP_FORMAT = 'kordamine-varukoopia';
export const BACKUP_VERSION = 1;

export interface BackupFile {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  progress: ReturnType<typeof serializeProgress>[];
  log: ReviewEntry[];
}

/** Varukoopia sisaldab ainult kordamise ajalugu. Nime, asukohta ega seadme andmeid seal pole. */
export function makeBackup(progress: Iterable<ItemProgress>, log: ReviewEntry[], now = new Date()): BackupFile {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    progress: [...progress].map(serializeProgress),
    log
  };
}

export class BackupError extends Error {}

/** Kontrollib ja loeb varukoopia faili. Viskab BackupError'i, kui fail pole sobiv. */
export function parseBackup(text: string): { progress: ItemProgress[]; log: ReviewEntry[] } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new BackupError('Fail ei ole loetav (pole JSON).');
  }
  const d = data as Partial<BackupFile>;
  if (!d || d.format !== BACKUP_FORMAT) throw new BackupError('See ei ole selle äpi varukoopia.');
  if (typeof d.version !== 'number' || d.version > BACKUP_VERSION) {
    throw new BackupError('Varukoopia on tehtud uuema äpiversiooniga. Uuenda äppi.');
  }
  if (!Array.isArray(d.progress) || !Array.isArray(d.log)) throw new BackupError('Varukoopia on puudulik.');

  const progress = d.progress.map((p, i) => {
    if (!p || typeof p.itemId !== 'string' || typeof p.itemVersion !== 'number' || !p.card) {
      throw new BackupError(`Varukoopia kirje ${i + 1} on vigane.`);
    }
    const parsed = deserializeProgress(p);
    if (Number.isNaN(parsed.card.due.getTime())) throw new BackupError(`Varukoopia kirje ${i + 1} kuupäev on vigane.`);
    return { ...parsed, confidentError: p.confidentError === true };
  });
  const log = d.log.filter(
    (e): e is ReviewEntry => !!e && typeof e.itemId === 'string' && typeof e.at === 'string' && typeof e.rating === 'number'
  );
  return { progress, log };
}

export function backupFileName(now = new Date()): string {
  return `kordamine-varukoopia-${now.toISOString().slice(0, 10)}.json`;
}
