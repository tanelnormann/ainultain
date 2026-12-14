import { useState } from 'preact/hooks';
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
  const [topic, setTopic] = useState<string | undefined>(undefined);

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
        <div class="placeholder-banner" role="alert">
          <strong>{reviewHead}.</strong> {reviewRest.join('. ')}
        </div>
      )}
      <h2>{pack.title}</h2>
      <p class="today">{todayText(stats, now)}</p>

      <label class="topic-select">
        Alateema:{' '}
        <select value={topic ?? ''} onChange={(e) => setTopic((e.target as HTMLSelectElement).value || undefined)}>
          <option value="">Kõik teemad</option>
          {readiness.map((r) => (
            <option key={r.topic} value={r.topic}>
              {r.topic}
            </option>
          ))}
        </select>
      </label>

      <div class="start">
        {([2, 5, 10] as const).map((m) => (
          <button key={m} class="primary" disabled={stats.due + stats.fresh === 0} onClick={() => onStart(m, topic)}>
            {m} min
            <span class="sub">~{SESSION_SIZES[m]} küsimust</span>
          </button>
        ))}
      </div>

      <h3>Valmisolek teemade kaupa</h3>
      <ul class="readiness">
        {readiness.map((r) => (
          <li key={r.topic} class={`level-${r.level}`}>
            <div class="r-head">
              <span>{r.topic}</span>
              <span class="r-label">{LEVEL_LABEL[r.level]}</span>
            </div>
            <div class="bar" aria-hidden="true">
              <div style={{ width: `${Math.round((r.seen / r.total) * 100)}%` }} />
            </div>
            <p class="muted small">
              Nähtud {r.seen}/{r.total}
              {r.due > 0 && `, neist ${r.due} vaja korrata`}
            </p>
          </li>
        ))}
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
