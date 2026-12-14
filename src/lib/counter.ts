import { GOATCOUNTER_CODE } from '../config';

/**
 * Anonüümne loendur (GoatCounter, ilma JavaScripti-teegita: üks pildipäring sündmuse kohta).
 * Loeb ainult kolme asja:
 *  - äpi avamine ("/"),
 *  - valdkonna valik ("valdkond-<pakk>"),
 *  - vastus küsimusele ("oige/<küsimuse id>" või "vale/<küsimuse id>").
 * Ei saada küpsiseid, kasutaja andmeid ega seda, millise vastusevariandi kasutaja valis.
 * Võrguta tehtud sündmused pannakse seadmesse järjekorda (kuni MAX_QUEUE tükki) ja saadetakse, kui võrk tuleb tagasi.
 * Loendur ei tohi äppi kunagi katki teha: kõik vead neelatakse alla.
 */

const CODE_RE = /^[a-z0-9-]{2,50}$/;
const QUEUE_KEY = 'kordamine.loendur';
/** Rohkem võrguta sündmusi ei hoita; vanimad visatakse ära. */
export const MAX_QUEUE = 300;
/** Vahe järjekorrast saatmisel, et GoatCounteri serverit mitte üle koormata. */
const FLUSH_GAP_MS = 250;

export interface CountOptions {
  /** Sündmus (nt valdkonna valik või vastus), mitte lehe vaatamine. */
  event?: boolean;
  title?: string;
  /** Brauser on automaatjuhitav (testid, robotid). GoatCounter jätab sellised päringud välja. */
  bot?: boolean;
}

export interface QueuedHit {
  p: string;
  t?: string;
  e?: boolean;
}

type KV = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** Ehitab päringu aadressi. Tagastab null, kui kood pole täidetud või on vigane. */
export function buildCountUrl(code: string, path: string, opts: CountOptions = {}): string | null {
  if (!CODE_RE.test(code)) return null;
  const q = new URLSearchParams({ p: path });
  if (opts.title) q.set('t', opts.title);
  if (opts.event) q.set('e', 'true');
  if (opts.bot) q.set('b', '153');
  q.set('rnd', Math.random().toString(36).slice(2));
  return `https://${code}.goatcounter.com/count?${q.toString()}`;
}

/** Vastuse sündmus. Sisaldab ainult küsimuse id-d, õige/vale ja küsimuse teksti algust (avalik sisu). */
export function answerHit(itemId: string, correct: boolean, question: string): QueuedHit {
  const q = question.replace(/\s+/g, ' ').trim();
  return {
    p: `${correct ? 'oige' : 'vale'}/${itemId}`,
    t: q.length > 90 ? `${q.slice(0, 89)}…` : q,
    e: true
  };
}

export function readQueue(store: KV): QueuedHit[] {
  try {
    const v: unknown = JSON.parse(store.getItem(QUEUE_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((h): h is QueuedHit => typeof h?.p === 'string') : [];
  } catch {
    return [];
  }
}

export function enqueue(store: KV, hit: QueuedHit): void {
  const q = readQueue(store);
  q.push(hit);
  store.setItem(QUEUE_KEY, JSON.stringify(q.slice(-MAX_QUEUE)));
}

/** Võtab kogu järjekorra välja ja tühjendab selle. */
export function takeQueue(store: KV): QueuedHit[] {
  const q = readQueue(store);
  store.removeItem(QUEUE_KEY);
  return q;
}

function enabled(): boolean {
  return import.meta.env.PROD && CODE_RE.test(GOATCOUNTER_CODE) && typeof navigator !== 'undefined';
}

function send(hit: QueuedHit): void {
  const url = buildCountUrl(GOATCOUNTER_CODE, hit.p, { title: hit.t, event: hit.e, bot: navigator.webdriver === true });
  if (!url) return;
  const img = new Image();
  img.referrerPolicy = 'no-referrer';
  img.src = url;
}

function record(hit: QueuedHit): void {
  try {
    if (!enabled()) return;
    if (navigator.onLine) send(hit);
    else enqueue(localStorage, hit);
  } catch {
    // Loendur ei tohi äppi kunagi katki teha.
  }
}

/** Loeb ühe vaatamise või sündmuse. */
export function count(path: string, opts: Omit<CountOptions, 'bot'> = {}): void {
  record({ p: path, t: opts.title, e: opts.event });
}

/** Loeb ühe vastuse: õige või vale. */
export function countAnswer(itemId: string, correct: boolean, question: string): void {
  record(answerHit(itemId, correct, question));
}

/** Saadab võrguta kogunenud sündmused. Kutsutakse äpi avamisel ja siis, kui võrk tuleb tagasi. */
export function flushQueue(): void {
  try {
    if (!enabled() || !navigator.onLine) return;
    const hits = takeQueue(localStorage);
    hits.forEach((h, i) => setTimeout(() => send(h), i * FLUSH_GAP_MS));
  } catch {
    // Loendur ei tohi äppi kunagi katki teha.
  }
}

/** Käivitab järjekorra saatmise kohe ja iga kord, kui võrk tuleb tagasi. */
export function startCounter(): void {
  try {
    if (!enabled()) return;
    flushQueue();
    window.addEventListener('online', flushQueue);
  } catch {
    // Loendur ei tohi äppi kunagi katki teha.
  }
}
