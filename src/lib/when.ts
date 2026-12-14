/**
 * Järgmise kordamise aeg inimkeeles, kohaliku aja järgi.
 * Näited: "mõne minuti pärast", "umbes 40 minuti pärast", "täna kell 18:30", "homme", "5 päeva pärast".
 */
export function whenText(due: Date, now: Date): string {
  const min = Math.round((due.getTime() - now.getTime()) / 60000);
  if (min <= 5) return 'mõne minuti pärast';
  if (min < 60) return `umbes ${min} minuti pärast`;
  const days = dayDiff(now, due);
  if (days === 0) return `täna kell ${String(due.getHours()).padStart(2, '0')}:${String(due.getMinutes()).padStart(2, '0')}`;
  if (days === 1) return 'homme';
  return `${days} päeva pärast`;
}

/** Mitu kalendripäeva on kahe kohaliku kuupäeva vahel. */
function dayDiff(a: Date, b: Date): number {
  const da = new Date(a.getFullYear(), a.getMonth(), a.getDate());
  const db = new Date(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((db.getTime() - da.getTime()) / 86400000);
}
