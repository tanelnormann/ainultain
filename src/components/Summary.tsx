import type { SessionResult } from './Session';

interface Props extends SessionResult {
  onHome: () => void;
}

/** Sessiooni lõpp: vigade ülevaade on tasuta ja hästi nähtav, ilma punktide ja karistuseta. */
export function Summary({ total, firstTryCorrect, mistakes, onHome }: Props) {
  return (
    <section class="summary">
      <h2>Tehtud</h2>
      <p class="score">
        {total} küsimust, {firstTryCorrect} neist õigesti esimesel korral.
      </p>
      <p>Valesti läinud küsimused tulevad varsti uuesti ette, nii et sa ei pea neid ise meeles pidama.</p>
      {mistakes.length > 0 && (
        <>
          <h3>Vaata need veel kord üle</h3>
          <ul class="mistakes">
            {mistakes.map(({ item }) => (
              <li key={item.id}>
                <p class="q">{item.question}</p>
                <div class="a">
                  {item.type === 'ordering' ? (
                    <ol>
                      {item.steps.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                  ) : (
                    item.answer
                  )}
                </div>
                <p class="muted">{item.explanation}</p>
              </li>
            ))}
          </ul>
        </>
      )}
      <button class="primary" onClick={onHome}>
        Avalehele
      </button>
    </section>
  );
}
