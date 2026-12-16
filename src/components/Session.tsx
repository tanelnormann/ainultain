import { useEffect, useRef, useState } from 'preact/hooks';
import { countAnswer } from '../lib/counter';
import { requeueIfWrong } from '../lib/queue';
import { currentProgress, review } from '../lib/scheduler';
import { saveReview } from '../lib/storage';
import type { Item, ItemProgress, Outcome } from '../lib/types';
import { Flashcard } from './Flashcard';
import { Icon } from './Icon';
import { FreeText } from './FreeText';
import { Mcq } from './Mcq';
import { Ordering } from './Ordering';

export interface Mistake {
  item: Item;
}

export interface SessionResult {
  /** Mitu erinevat küsimust oli kordamises (kordused ei lähe arvesse). */
  total: number;
  /** Mitu neist läks esimesel korral õigesti. */
  firstTryCorrect: number;
  mistakes: Mistake[];
  /** Mitu korda vastas kasutaja esimesel katsel „Kindel“ ja mitu neist oli õige. */
  sure: number;
  sureCorrect: number;
}

interface Props {
  initialQueue: Item[];
  progress: Map<string, ItemProgress>;
  onProgress: (p: ItemProgress) => void;
  onFinish: (result: SessionResult) => void;
  /** Teemapaki nimi (veateate jaoks). */
  packTitle?: string;
}

/**
 * Üks kordamissessioon. Iga vastus salvestatakse kohe, nii et sessiooni võib
 * igal hetkel katkestada ja hiljem jätkata.
 *
 * Edenemine näitab ainult algseid küsimusi: valesti vastatud küsimus tuleb lõpus
 * uuesti ("Kordus"), aga ei lükka loendurit edasi.
 */
export function Session({ initialQueue, progress, onProgress, onFinish, packTitle }: Props) {
  const [queue, setQueue] = useState(initialQueue);
  const queueRef = useRef(initialQueue);
  const [pos, setPos] = useState(0);
  const [saveError, setSaveError] = useState(false);
  const mistakes = useRef<Map<string, Mistake>>(new Map());
  const requeued = useRef<Set<string>>(new Set());
  const firstTry = useRef<Map<string, boolean>>(new Map());
  const sureAnswers = useRef<Map<string, boolean>>(new Map());

  // Uus küsimus algab alati ekraani ülaosast.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pos]);

  const item = queue[pos];
  if (!item) return null;

  const original = initialQueue.length;
  const isRepeat = pos >= original;

  const result = (): SessionResult => {
    let ok = 0;
    for (const v of firstTry.current.values()) if (v) ok++;
    let sureCorrect = 0;
    for (const v of sureAnswers.current.values()) if (v) sureCorrect++;
    return {
      total: firstTry.current.size,
      firstTryCorrect: ok,
      mistakes: [...mistakes.current.values()],
      sure: sureAnswers.current.size,
      sureCorrect
    };
  };

  const handleAnswer = (outcome: Outcome) => {
    const now = new Date();
    const before = currentProgress(item, progress.get(item.id), now);
    const { progress: after, entry } = review(item, before, outcome, now);
    onProgress(after);
    saveReview(after, entry).catch(() => setSaveError(true));
    const wrong = outcome.kind === 'checked' ? !outcome.correct : outcome.grade === 1;
    countAnswer(item.id, !wrong, item.question);
    if (!firstTry.current.has(item.id)) {
      firstTry.current.set(item.id, !wrong);
      if (outcome.kind === 'checked' && outcome.confidence === 'sure') sureAnswers.current.set(item.id, !wrong);
    }
    if (wrong) mistakes.current.set(item.id, { item });
    // Järjekord uuendatakse kohe ka ref-is, et kohe järgnev "edasi" (mälukaardi hinne) näeks seda.
    queueRef.current = requeueIfWrong(queueRef.current, item, wrong, requeued.current);
    setQueue(queueRef.current);
  };

  const next = () => {
    if (pos + 1 >= queueRef.current.length) onFinish(result());
    else setPos(pos + 1);
  };

  const done = Math.min(pos, original);
  const repeats = queue.length - original;
  const key = `${item.id}-${pos}`;
  return (
    <section class="session">
      <header class="session-head">
        <span class="muted">
          {isRepeat ? `Kordus ${pos - original + 1} / ${repeats}` : `${pos + 1} / ${original}`}
        </span>
        <button class="link" onClick={() => onFinish(result())}>
          Lõpeta
        </button>
      </header>
      <div
        class="progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={original}
        aria-valuenow={done}
        aria-label="Edenemine"
      >
        <div style={{ width: `${isRepeat ? 100 : Math.round((done / original) * 100)}%` }} />
      </div>
      {saveError && <p class="warn">Salvestamine ebaõnnestus. Tee andmetest varukoopia.</p>}
      <p class="topic">
        {item.topic}
        {isRepeat && <span class="badge repeat">kordus</span>}
        {item.safetyCritical && (
          <span class="badge crit">
            <Icon name="siren" />
            ohutuskriitiline
          </span>
        )}
      </p>
      <h2 class="question">{item.question}</h2>
      {item.type === 'flashcard' && <Flashcard key={key} item={item} onAnswer={handleAnswer} onNext={next} packTitle={packTitle} />}
      {item.type === 'mcq' && <Mcq key={key} item={item} onAnswer={handleAnswer} onNext={next} packTitle={packTitle} />}
      {item.type === 'ordering' && <Ordering key={key} item={item} onAnswer={handleAnswer} onNext={next} packTitle={packTitle} />}
      {item.type === 'freetext' && <FreeText key={key} item={item} onAnswer={handleAnswer} onNext={next} packTitle={packTitle} />}
    </section>
  );
}
