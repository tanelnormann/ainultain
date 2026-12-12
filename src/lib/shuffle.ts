/** Fisher–Yates. rand on testide jaoks vahetatav. */
export function shuffle<T>(list: readonly T[], rand: () => number = Math.random): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Segab nii, et tulemus ei oleks juhuslikult juba õiges järjekorras (järjestusülesande jaoks). */
export function shuffleNotIdentity<T>(list: readonly T[], rand: () => number = Math.random): T[] {
  if (list.length < 2) return list.slice();
  for (let tries = 0; tries < 20; tries++) {
    const s = shuffle(list, rand);
    if (s.some((x, i) => x !== list[i])) return s;
  }
  const s = list.slice();
  [s[0], s[1]] = [s[1], s[0]];
  return s;
}
