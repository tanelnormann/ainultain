import { useState } from 'preact/hooks';
import type { FlashcardItem, Outcome } from '../lib/types';
import { Feedback } from './Feedback';

interface Props {
  item: FlashcardItem;
  onAnswer: (o: Outcome) => void;
  onNext: () => void;
  packTitle?: string;
}

const GRADES: { grade: 1 | 2 | 3 | 4; label: string; hint: string }[] = [
  { grade: 1, label: 'Ei mäletanud', hint: 'tuleb kohe uuesti' },
  { grade: 2, label: 'Raske', hint: '' },
  { grade: 3, label: 'Mäletasin', hint: '' },
  { grade: 4, label: 'Lihtne', hint: '' }
];

/** Mälukaart: mõtle vastus enne välja, siis vaata ja hinda ise ausalt. */
export function Flashcard({ item, onAnswer, onNext, packTitle }: Props) {
  const [revealed, setRevealed] = useState(false);
  const [graded, setGraded] = useState<number | null>(null);

  if (!revealed) {
    return (
      <div class="exercise">
        <p class="muted">Mõtle vastus enne peas välja.</p>
        <button class="primary" onClick={() => setRevealed(true)}>
          Näita vastust
        </button>
      </div>
    );
  }
  if (graded === null) {
    return (
      <div class="exercise">
        <p class="answer big">{item.answer}</p>
        <p class="muted">Kuidas läks?</p>
        <div class="grades">
          {GRADES.map((g) => (
            <button
              key={g.grade}
              class={g.grade === 1 ? 'again' : ''}
              onClick={() => {
                setGraded(g.grade);
                onAnswer({ kind: 'self', grade: g.grade });
              }}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>
    );
  }
  return <Feedback item={item} correct={null} answer={item.answer} packTitle={packTitle} onNext={onNext} />;
}
