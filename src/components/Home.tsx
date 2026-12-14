import { queueStats, SESSION_SIZES } from '../lib/queue';
import { LEVEL_LABEL, topicReadiness } from '../lib/readiness';
import type { ItemProgress, Pack } from '../lib/types';
import { whenText } from '../lib/when';

interface Props {
  packs: Pack[];
  /** null: kasutaja pole veel valdkonda valinud. */
  pack: Pack | null;
  onSelectPack: (id: string) => void;
  progress: Map<string, ItemProgress>;
  onStart: (minutes: 2 | 5 | 10, topic?: string) => void;
  onData: () => void;
  onAbout: () => void;
}

const GENERIC_REVIEW_NOTICE =
  'Ootab ülevaatust. Küsimusi pole veel asjatundja kontrollinud. Kui midagi erineb sellest, mida instruktor õpetab, kehtib instruktori õpetus.';

export function Home({ packs, pack, onSelectPack, progress, onStart, onData, onAbout }: Props) {
  const chooser = (
    <div class="area-chooser" role="group" aria-label="Valdkond">
      {packs.map((p) => (
        <button
          key={p.id}
          class={p.id === pack?.id ? 'area selected' : 'area'}
          aria-pressed={p.id === pack?.id}
          onClick={() => onSelectPack(p.id)}
        >
          {p.area}
          <span class="sub">{p.items.length} küsimust</span>
        </button>
      ))}
    </div>
  );

  const footer = (
    <nav class="footer-nav">
      <button class="link" onClick={onData}>
        Andmed ja varukoopia
      </button>
      <button class="link" onClick={onAbout}>
        Mis see äpp on?
      </button>
    </nav>
  );

  if (!pack)
    return (
      <section class="home">
        <h2>Mida soovid korrata?</h2>
        <p class="muted">Vali valdkond. Valikut saad hiljem siinsamas muuta.</p>
        {chooser}
        {footer}
      </section>
    );

  const now = new Date();
  const stats = queueStats(pack.items, progress, now);
  const readiness = topicReadiness(pack.items, progress, now);
  const [reviewHead, ...reviewRest] = (pack.reviewNotice ?? GENERIC_REVIEW_NOTICE).split('. ');
  const canStart = stats.due + stats.fresh > 0;

  return (
    <section class="home">
      <p class="chooser-label muted small">Valdkond</p>
      {chooser}
      {pack.placeholder && (
        <div class="placeholder-banner" role="alert">
          <strong>PLACEHOLDER-sisu.</strong> Need on näidisküsimused äpi katsetamiseks. Neid pole meditsiiniliselt
          üle vaadatud ja need ei ole ametlik õppematerjal. Ära õpi nende järgi.
        </div>
      )}
      {!pack.placeholder && pack.reviewPending && (
        <details class="review-note">
          <summary>
            <strong>{reviewHead}.</strong> <span class="more">Loe lähemalt</span>
          </summary>
          <p>{reviewRest.join('. ')}</p>
        </details>
      )}
      <h2>{pack.title}</h2>
      <p class="today">{todayText(stats, now)}</p>

      <button class="primary start-main" disabled={!canStart} onClick={() => onStart(5)}>
        Alusta
        <span class="sub">5 min, ~{SESSION_SIZES[5]} küsimust</span>
      </button>
      <div class="start-other">
        <span class="muted small">Või:</span>
        {([2, 10] as const).map((m) => (
          <button key={m} class="chip" disabled={!canStart} onClick={() => onStart(m)}>
            {m} min (~{SESSION_SIZES[m]})
          </button>
        ))}
      </div>

      <h3>Teemad</h3>
      <p class="muted small topics-hint">Puuduta teemat, et korrata ainult seda (5 min).</p>
      <ul class="topics">
        {readiness.map((r) => {
          const startable = r.due > 0 || r.seen < r.total;
          return (
            <li key={r.topic}>
              <button
                class={`topic-row level-${r.level}`}
                disabled={!startable}
                onClick={() => onStart(5, r.topic)}
                aria-label={`${r.topic}: ${LEVEL_LABEL[r.level]}, nähtud ${r.seen} ${r.total}-st`}
              >
                <span class="t-name">{r.topic}</span>
                <span class="t-count muted">
                  {r.seen}/{r.total}
                </span>
                <span class="r-label">{LEVEL_LABEL[r.level]}</span>
                <span class="bar" aria-hidden="true">
                  <span style={{ width: `${Math.round((r.seen / r.total) * 100)}%` }} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p class="muted small">Näitab ainult teadmiste värskust, mitte käelist oskust.</p>

      {footer}
    </section>
  );
}

/** Avalehe põhisõnum: mida täna teha. Peab olema kooskõlas teemade siltidega. */
function todayText(stats: { due: number; fresh: number; nextDue: Date | null }, now: Date): string {
  const { due, fresh, nextDue } = stats;
  if (due > 0) return `Täna kordamiseks: ${due} küsimust${fresh > 0 ? ` (lisaks ${fresh} uut)` : ''}.`;
  if (!nextDue) return `Ees on ${fresh} uut küsimust. Alusta lühikesest kordamisest.`;
  const next = `Järgmine kordamine ${whenText(nextDue, now)}.`;
  if (fresh > 0) return `Kordamised on praegu tehtud. ${next} Vahepeal võid õppida uusi küsimusi (${fresh}).`;
  return `Kõik on korratud. ${next}`;
}
