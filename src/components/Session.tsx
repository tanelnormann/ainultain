import { useRef, useState } from 'preact/hooks';
import { countAnswer } from '../lib/counter';
import { requeueIfWrong } from '../lib/queue';
import { currentProgress, review } from '../lib/scheduler';
import { saveReview } from '../lib/storage';
import type { Item, ItemProgress, Outcome } from '../lib/types';
import { Flashcard } from './Flashcard';
import { Mcq } from './Mcq';
import { Ordering } from './Ordering';

export interface Mistake {
  item: Item;
}

interface Props {
  initialQueue: Item[];
  progress: Map<string, ItemProgress>;
  onProgress: (p: ItemProgress) => void;
  onFinish: (result: { answered: number; mistakes: Mistake[] }) => void;
  /** Teemapaki nimi (veateate jaoks). */
  packTitle?: string;
}

/**
 * Üks kordamissessioon. Iga vastus salvestatakse kohe, nii et sessiooni võib
 * igal hetkel katkestada ja hiljem jätkata.
 */
export function Session({ initialQueue, progress, onProgress, onFinish, packTitle }: Props) {
  const [queue, setQueue] = useState(initialQueue);
  const [pos, setPos] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [saveError, setSaveError] = useState(false);
  const mistakes = useRef<Map<string, Mistake>>(new Map());
  const requeued = useRef<Set<string>>(new Set());

  const item = queue[pos];
  if (!item) return null;

  const handleAnswer = (outcome: Outcome) => {
    const now = new Date();
    const before = currentProgress(item, progress.get(item.id), now);
    const { progress: after, entry } = review(item, before, outcome, now);
    onProgress(after);
    saveReview(after, entry).catch(() => setSaveError(true));
    setAnswered((n) => n + 1);
    const wrong = outcome.kind === 'checked' ? !outcome.correct : outcome.grade === 1;
    countAnswer(item.id, !wrong, item.question);
    if (wrong) mistakes.current.set(item.id, { item });
    setQueue((q) => requeueIfWrong(q, item, wrong, requeued.current));
  };

  const next = () => {
    if (pos + 1 >= queue.length) {
      onFinish({ answered: answered, mistakes: [...mistakes.current.values()] });
    } else {
      setPos(pos + 1);
    }
  };

  const key = `${item.id}-${pos}`;
  return (
    <section class="session">
      <header class="session-head">
        <span class="muted">
          {pos + 1} / {queue.length}
        </span>
        <button class="link" onClick={() => onFinish({ answered, mistakes: [...mistakes.current.values()] })}>
          Lõpeta
        </button>
      </header>
      {saveError && <p class="warn">Salvestamine ebaõnnestus. Tee andmetest varukoopia.</p>}
      <p class="topic">
        {item.topic}
        {item.safetyCritical && <span class="badge">ohutuskriitiline</span>}
      </p>
      <h2 class="question">{item.question}</h2>
      {item.type === 'flashcard' && <Flashcard key={key} item={item} onAnswer={handleAnswer} onNext={next} packTitle={packTitle} />}
      {item.type === 'mcq' && <Mcq key={key} item={item} onAnswer={handleAnswer} onNext={next} packTitle={packTitle} />}
      {item.type === 'ordering' && <Ordering key={key} item={item} onAnswer={handleAnswer} onNext={next} packTitle={packTitle} />}
    </section>
  );
}
