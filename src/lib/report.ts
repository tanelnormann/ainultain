import type { Item } from './types';

/** Kui pikk võib üks väli kirjas olla. Pikk mailto-link ei avane kõigis telefonides. */
const MAX_FIELD = 300;

export interface ReportInput {
  /** E-posti aadress (src/config.ts ERROR_REPORT_CONTACT). */
  contact: string;
  item: Item;
  /** Teemapaki nimi, nt "Raadioside". */
  packTitle?: string;
  /** Kas vastus oli õige; mälukaardi puhul null. */
  correct: boolean | null;
  /** Mida kasutaja vastas (valikvastus, järjestus või ise kirjutatud vastus), kui see on teada. */
  given?: string;
}

function clip(s: string): string {
  const t = s.replace(/\s+/g, ' ').trim();
  return t.length > MAX_FIELD ? `${t.slice(0, MAX_FIELD - 1)}…` : t;
}

/** Õige vastus ühe reana. */
export function correctAnswerText(item: Item): string {
  if (item.type === 'ordering') return item.steps.map((s, i) => `${i + 1}. ${s}`).join('; ');
  return item.answer;
}

/** Kasutaja järjestus ühe reana. */
export function orderText(steps: string[]): string {
  return steps.map((s, i) => `${i + 1}. ${s}`).join('; ');
}

const VALID_EMAIL = /^[^\s@<>()"',;:]+@[^\s@<>()"',;:]+\.[^\s@<>()"',;:]+$/;

/**
 * mailto-link "Teata veast" nupule: kiri on juba täidetud paki, küsimuse tähise, küsimuse,
 * õige vastuse ja kasutaja vastusega, nii et kasutaja kirjutab ainult, mis on valesti või
 * miks ta nii vastas. Äpp ise midagi ei saada: kiri läheb kasutaja enda e-posti rakendusest.
 * Tagastab null, kui kontakti pole või see pole e-posti aadress.
 */
export function buildReportMailto({ contact, item, packTitle, correct, given }: ReportInput): string | null {
  const to = contact.trim();
  if (!VALID_EMAIL.test(to)) return null;

  const result =
    correct === null
      ? item.type === 'freetext'
        ? 'äpp ei leidnud kõiki osi, hindan ise'
        : 'mälukaart'
      : correct
        ? 'vastasin õigesti'
        : 'vastasin valesti';
  const lines = [
    'Mis on valesti, mis jäi segaseks või miks vastasid nii, nagu vastasid? Kirjuta siia:',
    '',
    '',
    '',
    '--- Allolevat ära muuda, see aitab küsimuse üles leida ---',
    `Pakk: ${clip(packTitle ?? '')}`,
    `Tähis: ${item.id} v${item.version}`,
    `Küsimus: ${clip(item.question)}`,
    `Õige vastus: ${clip(correctAnswerText(item))}`
  ];
  if (given !== undefined && (correct === false || (correct === null && item.type === 'freetext'))) lines.push(`Minu vastus: ${clip(given)}`);
  lines.push(`Tulemus: ${result}`);

  const subject = `Ainult Ain: viga küsimuses ${item.id}`;
  // RFC 6068: reavahetus on %0D%0A.
  const body = lines.join('\r\n');
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
