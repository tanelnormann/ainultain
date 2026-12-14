import type { Pack, PackIndex } from './types';

/** Teemapakid tulevad äpiga kaasa ja salvestatakse koos äpiga seadmesse (töötab ilma võrguta). */
export async function loadPacks(): Promise<Pack[]> {
  const res = await fetch('./content/pakid.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Sisu ei õnnestunud laadida (${res.status}).`);
  const index = (await res.json()) as PackIndex;
  return index.packs;
}

const SELECTED_KEY = 'kordamine.valitudPakk';

/** Viimati valitud teemapakk. Hoitakse ainult selles seadmes. */
export function loadSelectedPackId(): string | null {
  try {
    return localStorage.getItem(SELECTED_KEY);
  } catch {
    return null;
  }
}

export function saveSelectedPackId(id: string): void {
  try {
    localStorage.setItem(SELECTED_KEY, id);
  } catch {
    // Privaatrežiimis võib localStorage puududa. Siis küsitakse valikut järgmisel korral uuesti.
  }
}

const INTRO_KEY = 'kordamine.sissejuhatusNahtud';
/**
 * Sissejuhatuse versioon. Kui sissejuhatus oluliselt muutub, tõsta seda: siis näevad ka varasemad kasutajad
 * uut sissejuhatust ühe korra. 1 = esimene (3 ekraani), 2 = põhjalik selgitus (2026-12-14).
 */
const INTRO_VERSION = '2';

/** Kas sissejuhatus on selles seadmes juba näidatud. Kui salvestada ei saa, ei näidata seda igal avamisel uuesti. */
export function loadIntroSeen(): boolean {
  try {
    return localStorage.getItem(INTRO_KEY) === INTRO_VERSION;
  } catch {
    return true;
  }
}

export function saveIntroSeen(): void {
  try {
    localStorage.setItem(INTRO_KEY, INTRO_VERSION);
  } catch {
    // Privaatrežiimis võib localStorage puududa.
  }
}
