import { useMemo, useState } from 'preact/hooks';
import { shuffle } from '../lib/shuffle';
import type { Confidence, McqItem, Outcome } from '../lib/types';
import { ActionBar } from './ActionBar';
import { ConfidenceButtons } from './Confidence';
import { Feedback } from './Feedback';

interface Props {
  item: McqItem;
  onAnswer: (o: Outcome) => void;
  onNext: () => void;
  packTitle?: string;
}

/** Valikvastus: tagasiside näidatakse alati, et vale variant meelde ei jääks. */
export function Mcq({ item, onAnswer, onNext, packTitle }: Props) {
  const options = useMemo(() => shuffle([item.answer, ...item.distractors]), [item]);
  const [picked, setPicked] = useState<string | null>(null);
  const [done, setDone] = useState<{ correct: boolean; confidence?: Confidence } | null>(null);

  const submit = (confidence?: Confidence) => {
    if (picked === null) return;
    const correct = picked === item.answer;
    setDone({ correct, confidence });
    onAnswer({ kind: 'checked', correct, confidence });
  };

  return (
    <div class="exercise">
      <ul class="options">
        {options.map((o) => {
          let cls = 'option';
          let mark: string | null = null;
          if (done) {
            if (o === item.answer) {
              cls += ' correct';
              mark = '✓';
            } else if (o === picked) {
              cls += ' wrong';
              mark = '✗';
            }
          } else if (o === picked) cls += ' selected';
          return (
            <li key={o}>
              <button class={cls} disabled={!!done} aria-pressed={o === picked} onClick={() => setPicked(o)}>
                {mark && (
                  <span class="mark" aria-label={mark === '✓' ? 'õige' : 'vale'}>
                    {mark}
                  </span>
                )}
                {o}
              </button>
            </li>
          );
        })}
      </ul>
      {!done && (
        <ActionBar>
          {item.safetyCritical && picked !== null ? (
            <ConfidenceButtons onPick={submit} />
          ) : (
            <button class="primary wide" disabled={picked === null} onClick={() => submit()}>
              {picked === null ? 'Vali vastus' : 'Vasta'}
            </button>
          )}
        </ActionBar>
      )}
      {done && (
        <Feedback
          item={item}
          correct={done.correct}
          answer={done.correct ? undefined : item.answer}
          confidentError={!done.correct && done.confidence === 'sure'}
          packTitle={packTitle}
          given={picked ?? undefined}
          onNext={onNext}
        />
      )}
    </div>
  );
}
