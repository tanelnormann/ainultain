import { useState } from 'preact/hooks';
import type { FlashcardItem, Outcome } from '../lib/types';
import { ActionBar } from './ActionBar';
import { Feedback } from './Feedback';
import { GradeButtons } from './GradeButtons';

interface Props {
  item: FlashcardItem;
  onAnswer: (o: Outcome) => void;
  onNext: () => void;
  packTitle?: string;
}

const GRADES: { grade: 1 | 2 | 3 | 4; label: string }[] = [
  { grade: 1, label: 'Ei mäletanud' },
  { grade: 2, label: 'Raske' },
  { grade: 3, label: 'Mäletasin' },
  { grade: 4, label: 'Lihtne' }
];

/**
 * Mälukaart: mõtle vastus enne välja, siis vaata. Vastus, selgitus ja hindenupud on ühel ekraanil;
 * hinde vajutus salvestab ja viib kohe järgmise küsimuse juurde.
 */
export function Flashcard({ item, onAnswer, onNext, packTitle }: Props) {
  const [revealed, setRevealed] = useState(false);

  if (!revealed) {
    return (
      <div class="exercise">
        <p class="muted">Mõtle vastus enne peas välja.</p>
        <ActionBar>
          <button class="primary wide" onClick={() => setRevealed(true)}>
            Näita vastust
          </button>
        </ActionBar>
      </div>
    );
  }
  return (
    <div class="exercise">
      <Feedback
        item={item}
        correct={null}
        answer={item.answer}
        packTitle={packTitle}
        onNext={onNext}
        action={
          <div>
            <p class="bar-label">Kuidas läks? Ole enda vastu aus.</p>
            <GradeButtons
              fail={GRADES[0]}
              pass={GRADES.slice(1)}
              onGrade={(grade) => {
                onAnswer({ kind: 'self', grade });
                onNext();
              }}
            />
          </div>
        }
      />
    </div>
  );
}
