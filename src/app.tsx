import { useEffect, useState } from 'preact/hooks';
import { About } from './components/About';
import { DataPage } from './components/DataPage';
import { Home } from './components/Home';
import { Intro } from './components/Intro';
import { Session, type SessionResult } from './components/Session';
import { Summary } from './components/Summary';
import { loadIntroSeen, loadPacks, loadSelectedPackId, saveIntroSeen, saveSelectedPackId } from './lib/content';
import { buildQueue, queueStats, SESSION_SIZES } from './lib/queue';
import { count, startCounter } from './lib/counter';
import { loadAllProgress, requestPersistence } from './lib/storage';
import type { Item, ItemProgress, Pack } from './lib/types';

type Screen =
  | { name: 'home' }
  | { name: 'session'; queue: Item[] }
  | ({ name: 'summary' } & SessionResult)
  | { name: 'data' }
  | { name: 'about' }
  | { name: 'intro' };

export function App() {
  const [packs, setPacks] = useState<Pack[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(loadSelectedPackId());
  const [progress, setProgress] = useState<Map<string, ItemProgress>>(new Map());
  const [error, setError] = useState<string | null>(null);
  const [screen, setScreen] = useState<Screen>(loadIntroSeen() ? { name: 'home' } : { name: 'intro' });

  useEffect(() => {
    Promise.all([loadPacks(), loadAllProgress()])
      .then(([p, prog]) => {
        setPacks(p);
        setProgress(prog);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
    void requestPersistence();
    count('/', { title: 'Ainult Ain' });
    startCounter();
  }, []);

  // Iga vaade algab ekraani ülaosast (muidu jääks avaleht pärast kokkuvõtet alla keritud).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen.name]);

  const updateOne = (p: ItemProgress) =>
    setProgress((prev) => {
      const next = new Map(prev);
      next.set(p.itemId, p);
      return next;
    });

  // Valitud pakk. Kui salvestatud valikut enam pole (pakk eemaldati), küsitakse uuesti.
  const pack = packs?.find((p) => p.id === selectedId) ?? null;
  const selectPack = (id: string) => {
    setSelectedId(id);
    saveSelectedPackId(id);
    const area = packs?.find((p) => p.id === id)?.area;
    count(`valdkond-${id}`, { event: true, title: area ? `Valdkond: ${area}` : undefined });
  };

  const start = (minutes: 2 | 5 | 10, topic?: string) => {
    if (!pack) return;
    const queue = buildQueue(pack.items, progress, new Date(), SESSION_SIZES[minutes], topic);
    if (queue.length > 0) setScreen({ name: 'session', queue });
  };

  let body;
  if (error) body = <p class="warn">{error}</p>;
  else if (!packs) body = <p class="muted">Laen…</p>;
  else if (screen.name === 'intro')
    body = (
      <Intro
        packs={packs}
        onSelectPack={(id) => {
          selectPack(id);
          saveIntroSeen();
          setScreen({ name: 'home' });
        }}
        onDone={() => {
          saveIntroSeen();
          setScreen({ name: 'home' });
        }}
      />
    );
  else if (screen.name === 'home')
    body = (
      <Home
        key={pack?.id ?? 'none'}
        packs={packs}
        pack={pack}
        onSelectPack={selectPack}
        progress={progress}
        onStart={start}
        onData={() => setScreen({ name: 'data' })}
        onAbout={() => setScreen({ name: 'about' })}
      />
    );
  else if (screen.name === 'session')
    body = (
      <Session
        initialQueue={screen.queue}
        packTitle={pack?.title}
        progress={progress}
        onProgress={updateOne}
        onFinish={(r) => setScreen({ name: 'summary', ...r })}
      />
    );
  else if (screen.name === 'summary')
    body = (
      <Summary
        total={screen.total}
        firstTryCorrect={screen.firstTryCorrect}
        mistakes={screen.mistakes}
        sure={screen.sure}
        sureCorrect={screen.sureCorrect}
        stats={pack ? queueStats(pack.items, progress, new Date()) : null}
        onMore={() => start(5)}
        onHome={() => setScreen({ name: 'home' })}
      />
    );
  else if (screen.name === 'data')
    body = <DataPage onBack={() => setScreen({ name: 'home' })} onReplaced={setProgress} />;
  else body = <About onBack={() => setScreen({ name: 'home' })} onIntro={() => setScreen({ name: 'intro' })} />;

  return (
    <div class="shell">
      <header class="app-head">
        {screen.name === 'data' || screen.name === 'about' ? (
          <button class="link back" onClick={() => setScreen({ name: 'home' })}>
            ← Avaleht
          </button>
        ) : (
          <h1>
            <button class="title-btn" onClick={() => setScreen({ name: 'home' })}>
              <img class="title-logo" src="./icon.svg" width={28} height={28} alt="" />
              Ainult Ain
            </button>
          </h1>
        )}
        {pack?.placeholder && <span class="badge placeholder">PLACEHOLDER</span>}
        {pack && !pack.placeholder && pack.reviewPending && (
          <span class="badge placeholder">OOTAB ÜLEVAATUST</span>
        )}
      </header>
      <main>{body}</main>
    </div>
  );
}
