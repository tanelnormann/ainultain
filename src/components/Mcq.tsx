import { useMemo, useState } from 'preact/hooks';
import { shuffle } from '../lib/shuffle';
import type { Confidence, McqItem, Outcome } from '../lib/types';
import { ActionBar } from './ActionBar';
import { ConfidenceButtons } from './Confidence';
import { Feedback } from './Feedback';
import { Icon } from './Icon';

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
  const [done, setDone] = useState<{ correct: boolean } | null>(null);
  const [confidentError, setConfidentError] = useState(false);

  const submit = () => {
    if (picked === null) return;
    const correct = picked === item.answer;
    setDone({ correct });
    // Ohutuskriitilisel küsimusel salvestatakse vastus alles pärast kindluse valikut.
    if (!item.safetyCritical) onAnswer({ kind: 'checked', correct });
  };

  const pickConfidence = (confidence: Confidence) => {
    if (!done) return;
    onAnswer({ kind: 'checked', correct: done.correct, confidence });
    // Kindel, aga vale: näita hoiatust ja lase see läbi lugeda, enne kui edasi minna.
    if (!done.correct && confidence === 'sure') setConfidentError(true);
    else onNext();
  };

  return (
    <div class="exercise">
      <ul class="options">
        {options.map((o) => {
          let cls = 'option';
          let mark: 'check' | 'x' | null = null;
          let tag: string | null = null;
          if (done) {
            if (o === item.answer) {
              cls += ' correct';
              mark = 'check';
              tag = 'Õige vastus';
            } else if (o === picked) {
              cls += ' wrong';
              mark = 'x';
              tag = 'Sinu vastus';
            }
          } else if (o === picked) cls += ' selected';
          return (
            <li key={o}>
              <button class={cls} disabled={!!done} aria-pressed={o === picked} onClick={() => setPicked(o)}>
                {mark && (
                  <span class="mark" role="img" aria-label={mark === 'check' ? 'õige' : 'vale'}>
                    <Icon name={mark} />
                  </span>
                )}
                <span class="opt-text">
                  {tag && <span class="opt-tag">{tag}</span>}
                  {o}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {!done && (
        <ActionBar>
          <button class="primary wide" disabled={picked === null} onClick={submit}>
            {picked === null ? 'Vali vastus' : 'Vasta'}
          </button>
        </ActionBar>
      )}
      {done && (
        <Feedback
          item={item}
          correct={done.correct}
          answer={done.correct ? undefined : item.answer}
          confidentError={confidentError}
          packTitle={packTitle}
          given={picked ?? undefined}
          whyWrong={picked !== null && !done.correct ? item.whyWrong?.[picked] : undefined}
          onNext={onNext}
          action={item.safetyCritical && !confidentError ? <ConfidenceButtons correct={done.correct} onPick={pickConfidence} /> : undefined}
        />
      )}
    </div>
  );
}
