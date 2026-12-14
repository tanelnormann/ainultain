import { useState } from 'preact/hooks';
import { queueStats, SESSION_SIZES } from '../lib/queue';
import { LEVEL_LABEL, topicReadiness } from '../lib/readiness';
import type { ItemProgress, Pack } from '../lib/types';

interface Props {
  pack: Pack;
  progress: Map<string, ItemProgress>;
  onStart: (minutes: 2 | 5 | 10, topic?: string) => void;
  onData: () => void;
  onAbout: () => void;
}

export function Home({ pack, progress, onStart, onData, onAbout }: Props) {
  const now = new Date();
  const stats = queueStats(pack.items, progress, now);
  const readiness = topicReadiness(pack.items, progress, now);
  const [topic, setTopic] = useState<string | undefined>(undefined);

  return (
    <section class="home">
      {pack.placeholder && (
        <div class="placeholder-banner" role="alert">
          <strong>PLACEHOLDER-sisu.</strong> Need on näidisküsimused äpi katsetamiseks. Neid pole meditsiiniliselt
          üle vaadatud ja need ei ole ametlik õppematerjal. Ära õpi nende järgi.
        </div>
      )}
      {!pack.placeholder && pack.reviewPending && (
        <div class="placeholder-banner" role="alert">
          <strong>Ootab meditsiinilist ülevaatust.</strong> Küsimused on kirjutatud avalike TCCC juhendite põhjal,
          aga meditsiinitaustaga inimene pole neid veel kontrollinud. Kui midagi erineb sellest, mida instruktor
          õpetab, kehtib instruktori õpetus.
        </div>
      )}
      <h2>{pack.title}</h2>
      {pack.description && <p class="pack-description">{pack.description}</p>}
      <p class="today">
        {stats.due > 0
          ? `Täna kordamiseks: ${stats.due} küsimust`
          : stats.fresh > 0
            ? 'Kordamist vajavaid küsimusi praegu pole. Võid alustada uutega.'
            : 'Kõik on praegu korratud. Tule hiljem tagasi.'}
        {stats.fresh > 0 && stats.due > 0 && ` (lisaks ${stats.fresh} uut)`}
      </p>

      <label class="topic-select">
        Teema:{' '}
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
              <div style={{ width: `${Math.round(r.recall * 100)}%` }} />
            </div>
            <p class="muted small">
              Nähtud {r.seen}/{r.total}. Meenumise tõenäosus praegu u {Math.round(r.recall * 100)}%.
            </p>
          </li>
        ))}
      </ul>
      <p class="muted small">Näitab ainult teadmiste värskust, mitte käelist oskust.</p>

      <nav class="footer-nav">
        <button class="link" onClick={onData}>
          Andmed ja varukoopia
        </button>
        <button class="link" onClick={onAbout}>
          Mis see äpp on?
        </button>
      </nav>
    </section>
  );
}
