import type { QueueStats } from '../lib/queue';
import { whenText } from '../lib/when';
import { ActionBar } from './ActionBar';
import type { SessionResult } from './Session';

interface Props extends SessionResult {
  /** Valitud paki seis pärast kordamist (null, kui pakki pole). */
  stats: QueueStats | null;
  onMore: () => void;
  onHome: () => void;
}

/** Sessiooni lõpp: vigade ülevaade on tasuta ja hästi nähtav, ilma punktide ja karistuseta. */
export function Summary({ total, firstTryCorrect, mistakes, sure, sureCorrect, stats, onMore, onHome }: Props) {
  const canMore = !!stats && stats.due + stats.fresh > 0;
  return (
    <section class="summary">
      <h2>Tehtud</h2>
      <p class="score">
        {firstTryCorrect} / {total} õigesti esimesel korral.
      </p>
      {sure > 0 && (
        <p class={sureCorrect < sure ? 'calibration off' : 'calibration'}>
          Kui vastasid „Kindel“, olid õige {sureCorrect} korral {sure}-st.
          {sureCorrect < sure && ' Kindel, aga vale on kõige ohtlikum viga.'}
        </p>
      )}
      {stats && <p class="next">{nextText(stats)}</p>}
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
      <ActionBar>
        <div class="two-buttons">
          {canMore && (
            <button class="primary" onClick={onMore}>
              Veel 5 min
            </button>
          )}
          <button class={canMore ? '' : 'primary'} onClick={onHome}>
            Valmis
          </button>
        </div>
      </ActionBar>
    </section>
  );
}

function nextText(stats: QueueStats): string {
  if (stats.due > 0) return `Kordamist ootab veel ${stats.due} küsimust.`;
  if (stats.nextDue) return `Järgmine kordamine ${whenText(stats.nextDue, new Date())}.`;
  return stats.fresh > 0 ? `Uusi küsimusi on veel ${stats.fresh}.` : 'Kõik on korratud.';
}
