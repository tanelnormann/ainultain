import type { Pack } from './types';

/** Sisupakk tuleb äpiga kaasa ja salvestatakse koos äpiga seadmesse (töötab ilma võrguta). */
export async function loadPack(): Promise<Pack> {
  const res = await fetch('./content/pakk.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Sisupakki ei õnnestunud laadida (${res.status}).`);
  return (await res.json()) as Pack;
}
