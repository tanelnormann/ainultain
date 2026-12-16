import { Icon } from './Icon';

interface Grade<G extends number> {
  grade: G;
  label: string;
}

/**
 * Enesehinde nupud: läbikukkumine („Ei mäletanud“, „Vale“) on omaette real ristiga,
 * läbivad hinded selle all ühes reas. Nii ei loeta „Raske“ ekslikult läbikukkumiseks.
 */
export function GradeButtons<G extends number>({
  fail,
  pass,
  onGrade
}: {
  fail: Grade<G>;
  pass: Grade<G>[];
  onGrade: (g: G) => void;
}) {
  return (
    <div class="grades">
      <button class="again" onClick={() => onGrade(fail.grade)}>
        <Icon name="x" />
        {fail.label}
      </button>
      <div class="grades-pass" style={{ gridTemplateColumns: `repeat(${pass.length}, minmax(0, 1fr))` }}>
        {pass.map((g) => (
          <button key={g.grade} onClick={() => onGrade(g.grade)}>
            {g.label}
          </button>
        ))}
      </div>
    </div>
  );
}
