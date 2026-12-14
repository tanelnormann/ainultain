/**
 * Vaba vastuse kontroll. Töötab täielikult seadmes, ilma serveri ja tehisintellektita.
 *
 * Igal küsimusel on võtmeosad (näiteks kutsung, SIDEKONTROLL, KUULDEL), mis peavad vastuses
 * olema ja just selles järjekorras. Osade vahel võib olla muid sõnu. Lisaks võivad olla
 * keelatud sõnad (näiteks KORDA), mille olemasolu teeb vastuse alati valeks.
 *
 * Võrdlemisel ei arvestata suuri ja väikeseid tähti, kirjavahemärke ega täpitähti.
 * Numbrid loetakse sõnadena („7“ = „seitse“). Pikemates sõnades lubatakse trükiviga.
 */

/** Üks võtmeosa: üks või mitu lubatud kuju (tabelis eraldatud kaldkriipsuga /). */
export type KeyPart = string[];

export type PartStatus = 'ok' | 'missing' | 'misplaced';

export interface PartResult {
  /** Osa nii, nagu see on tabelis kirjas (esimene lubatud kuju). */
  label: string;
  status: PartStatus;
}

export interface FreeTextResult {
  /** Kõik osad on olemas õiges järjekorras ja keelatud sõnu pole. */
  correct: boolean;
  parts: PartResult[];
  /** Vastusest leitud keelatud sõnad (tabelis kirjas olevas kujus). */
  forbiddenFound: string[];
  /** Kasutaja ei kirjutanud midagi. */
  empty: boolean;
}

const DIGIT_WORDS = ['null', 'üks', 'kaks', 'kolm', 'neli', 'viis', 'kuus', 'seitse', 'kaheksa', 'üheksa'];

/**
 * Sõnad, mis peavad olema täpselt õiged: numbrid ja sidekontrolli hinnangud.
 * „kuus“ ja „kaks“ või „viiele“ ja „kahele“ ei tohi trükivea lubamise tõttu segi minna.
 */
const EXACT_WORDS = new Set(
  [...DIGIT_WORDS, 'viiele', 'neljale', 'kolmele', 'kahele', 'ühele'].map(fold)
);

/** Täpitähed lihtsaks (õ, ä -> a jne), et telefoni klaviatuur ei teeks vastust valeks. */
function fold(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .normalize('NFC');
}

/** Teeb tekstist võrreldavate sõnade loendi. */
export function tokenize(text: string): string[] {
  const lower = text.toLocaleLowerCase('et');
  // Numbrid eraldi sõnadeks: "BK2" -> "bk 2", "1430" -> "1 4 3 0".
  const spaced = lower.replace(/\d/g, (d) => ` ${DIGIT_WORDS[Number(d)]} `);
  return fold(spaced)
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t !== '');
}

/** Mitu trükiviga lubatakse sõna pikkuse järgi. */
function allowedTypos(word: string): number {
  if (EXACT_WORDS.has(word) || word.length <= 4) return 0;
  if (word.length <= 7) return 1;
  return 2;
}

/** Damerau-Levenshteini kaugus (vahetatud naabertähed loevad üheks veaks). */
function distance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

function wordMatches(expected: string, given: string, fuzzy: boolean): boolean {
  if (expected === given) return true;
  if (!fuzzy) return false;
  const typos = allowedTypos(expected);
  return typos > 0 && Math.abs(expected.length - given.length) <= typos && distance(expected, given) <= typos;
}

/** Kõik kohad vastuses, kust see fraas algab. Tagastab [algus, lõpp) paarid. */
function findPhrase(tokens: string[], phrase: string[], fuzzy: boolean): [number, number][] {
  const hits: [number, number][] = [];
  if (phrase.length === 0) return hits;
  for (let i = 0; i + phrase.length <= tokens.length; i++) {
    if (phrase.every((w, k) => wordMatches(w, tokens[i + k], fuzzy))) hits.push([i, i + phrase.length]);
  }
  return hits;
}

/** Kõik kohad, kus võtmeosa mõni lubatud kuju vastuses esineb. */
function findPart(tokens: string[], part: KeyPart): [number, number][] {
  const hits = part.flatMap((alt) => findPhrase(tokens, tokenize(alt), true));
  return hits.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
}

/**
 * Leiab suurima hulga võtmeosi, mis esinevad vastuses õiges järjekorras ega kattu.
 * Tagastab iga osa kohta tema koha vastuses või null, kui see ei mahtunud järjekorda.
 */
function bestOrder(hits: [number, number][][]): ([number, number] | null)[] {
  const n = hits.length;
  // memo[i][from] = parim tulemus osadest i.. alates vastuse sõnast from
  type Best = { count: number; picks: ([number, number] | null)[] };
  const memo = new Map<string, Best>();
  const solve = (i: number, from: number): Best => {
    if (i === n) return { count: 0, picks: [] };
    const key = `${i}:${from}`;
    const cached = memo.get(key);
    if (cached) return cached;
    const skip = solve(i + 1, from);
    let best: Best = { count: skip.count, picks: [null, ...skip.picks] };
    const hit = hits[i].find(([start]) => start >= from);
    if (hit) {
      const take = solve(i + 1, hit[1]);
      // Võrdse tulemuse korral eelista varasemat osa.
      if (take.count + 1 >= best.count) best = { count: take.count + 1, picks: [hit, ...take.picks] };
    }
    memo.set(key, best);
    return best;
  };
  return solve(0, 0).picks;
}

/** Kontrollib kasutaja vastust. */
export function checkFreeText(answer: string, keyParts: KeyPart[], forbidden: string[] = []): FreeTextResult {
  const tokens = tokenize(answer);
  const empty = tokens.length === 0;
  const hits = keyParts.map((p) => findPart(tokens, p));
  const picked = bestOrder(hits);
  const used = picked.filter((h): h is [number, number] => h !== null);
  const free = ([s, e]: [number, number]) => used.every(([us, ue]) => e <= us || s >= ue);
  // Vales kohas = osa on vastuses olemas, aga mitte seal, kus peaks (ja seda pole juba teine osa kasutanud).
  const parts: PartResult[] = keyParts.map((p, i) => ({
    label: p[0],
    status: picked[i] ? 'ok' : hits[i].some(free) ? 'misplaced' : 'missing'
  }));
  // Keelatud sõnu otsitakse täpselt (ilma trükivea lubamiseta), et mitte leida neid sealt, kus neid pole.
  const forbiddenFound = forbidden.filter((f) => findPhrase(tokens, tokenize(f), false).length > 0);
  const correct = !empty && parts.every((p) => p.status === 'ok') && forbiddenFound.length === 0;
  return { correct, parts, forbiddenFound, empty };
}
