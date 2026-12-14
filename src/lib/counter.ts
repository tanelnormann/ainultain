import { GOATCOUNTER_CODE } from '../config';

/**
 * Anonüümne külastuste loendur (GoatCounter, ilma JavaScripti-teegita: üks pildipäring).
 * Saadab ainult lehe nime, näiteks "/" või "valdkond-side". Ei saada küpsiseid, kasutaja andmeid ega õppimise
 * tulemusi. Kui võrku pole, ei juhtu midagi: päring jäetakse tegemata ja äpp töötab edasi nagu enne.
 */

const CODE_RE = /^[a-z0-9-]{2,50}$/;

export interface CountOptions {
  /** Sündmus (nt valdkonna valik), mitte lehe vaatamine. */
  event?: boolean;
  title?: string;
  /** Brauser on automaatjuhitav (testid, robotid). GoatCounter jätab sellised päringud välja. */
  bot?: boolean;
}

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

/** Loeb ühe vaatamise või sündmuse. Ei viska kunagi viga. */
export function count(path: string, opts: Omit<CountOptions, 'bot'> = {}): void {
  try {
    // Arenduses ja testides ei loeta.
    if (!import.meta.env.PROD) return;
    if (typeof navigator === 'undefined' || !navigator.onLine) return;
    const url = buildCountUrl(GOATCOUNTER_CODE, path, { ...opts, bot: navigator.webdriver === true });
    if (!url) return;
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = url;
  } catch {
    // Loendur ei tohi äppi kunagi katki teha.
  }
}
