/**
 * Kuhu kasutaja saab sisuvigadest teada anda (e-post). Äpp ise midagi ei saada:
 * nupp "Teata veast" avab kasutaja e-posti rakenduses kirja, kus pakk, küsimuse tähis, küsimus,
 * õige vastus ja kasutaja vastus on juba kirjas (src/lib/report.ts). Aadress on avalik.
 * Tühja väärtusega näitab nupp ainult küsimuse tähist.
 */
export const ERROR_REPORT_CONTACT = 'tanel.normann+KLkordamine@gmail.com';

/**
 * Anonüümne loendur (GoatCounter, https://www.goatcounter.com): äpi avamised, valdkonna valikud ja õiged/valed
 * vastused küsimuste kaupa. Küpsiseid, kasutaja andmeid ega valitud vastusevarianti ei saadeta. Vt src/lib/counter.ts.
 * Siia käib GoatCounteri saidi kood: aadressi https://KOOD.goatcounter.com esimene osa (nt "kordamine").
 * Konto loodi 2026-12-14, statistika: https://kordamine.goatcounter.com. Tühja väärtusega loendur ei tööta.
 */
export const GOATCOUNTER_CODE = 'kordamine';
