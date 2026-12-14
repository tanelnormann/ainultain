import { useMemo, useState } from 'preact/hooks';
import { shuffleNotIdentity } from '../lib/shuffle';
import type { Confidence, OrderingItem, Outcome } from '../lib/types';
import { ActionBar } from './ActionBar';
import { ConfidenceButtons } from './Confidence';
import { Feedback } from './Feedback';
import { orderText } from '../lib/report';

interface Props {
  item: OrderingItem;
  onAnswer: (o: Outcome) => void;
  onNext: () => void;
  packTitle?: string;
}

/** Järjestamine: puuduta samme õiges järjekorras. Puudutus valitud sammul võtab selle tagasi. */
export function Ordering({ item, onAnswer, onNext, packTitle }: Props) {
  const pool = useMemo(() => shuffleNotIdentity(item.steps), [item]);
  const [chosen, setChosen] = useState<string[]>([]);
  const [done, setDone] = useState<{ correct: boolean } | null>(null);
  const [confidentError, setConfidentError] = useState(false);
  const remaining = pool.filter((s) => !chosen.includes(s));
  const complete = chosen.length === item.steps.length;

  const submit = () => {
    const correct = chosen.every((s, i) => s === item.steps[i]);
    setDone({ correct });
    // Ohutuskriitilisel küsimusel salvestatakse vastus alles pärast kindluse valikut.
    if (!item.safetyCritical) onAnswer({ kind: 'checked', correct });
  };

  const pickConfidence = (confidence: Confidence) => {
    if (!done) return;
    onAnswer({ kind: 'checked', correct: done.correct, confidence });
    if (!done.correct && confidence === 'sure') setConfidentError(true);
    else onNext();
  };

  return (
    <div class="exercise">
      <ol class="chosen">
        {chosen.map((s, i) => {
          const ok = s === item.steps[i];
          const cls = done ? (ok ? 'step correct' : 'step wrong') : 'step';
          return (
            <li key={s}>
              <button class={cls} disabled={!!done} onClick={() => setChosen(chosen.filter((c) => c !== s))}>
                {done && (
                  <span class="mark" aria-label={ok ? 'õiges kohas' : 'vales kohas'}>
                    {ok ? '✓' : '✗'}
                  </span>
                )}
                {s}
              </button>
            </li>
          );
        })}
        {!done && remaining.length > 0 && <li class="placeholder-step">vali järgmine samm</li>}
      </ol>
      {!done && (
        <ul class="pool">
          {remaining.map((s) => (
            <li key={s}>
              <button class="step" onClick={() => setChosen([...chosen, s])}>
                {s}
              </button>
            </li>
          ))}
        </ul>
      )}
      {!done && (
        <ActionBar>
          <button class="primary wide" disabled={!complete} onClick={submit}>
            {complete ? 'Kontrolli' : `Vali veel ${remaining.length}`}
          </button>
        </ActionBar>
      )}
      {done && (
        <Feedback
          item={item}
          correct={done.correct}
          confidentError={confidentError}
          action={item.safetyCritical && !confidentError ? <ConfidenceButtons onPick={pickConfidence} /> : undefined}
          packTitle={packTitle}
          given={orderText(chosen)}
          onNext={onNext}
        >
          {!done.correct && (
            <div class="answer">
              <span class="label">Õige järjekord:</span>
              <ol>
                {item.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
          )}
        </Feedback>
      )}
    </div>
  );
}
