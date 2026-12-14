import { useMemo, useState } from 'preact/hooks';
import { shuffleNotIdentity } from '../lib/shuffle';
import type { Confidence, OrderingItem, Outcome } from '../lib/types';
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
  const [done, setDone] = useState<{ correct: boolean; confidence?: Confidence } | null>(null);
  const remaining = pool.filter((s) => !chosen.includes(s));
  const complete = chosen.length === item.steps.length;

  const submit = (confidence?: Confidence) => {
    const correct = chosen.every((s, i) => s === item.steps[i]);
    setDone({ correct, confidence });
    onAnswer({ kind: 'checked', correct, confidence });
  };

  return (
    <div class="exercise">
      <ol class="chosen">
        {chosen.map((s, i) => {
          const cls = done ? (s === item.steps[i] ? 'step correct' : 'step wrong') : 'step';
          return (
            <li key={s}>
              <button class={cls} disabled={!!done} onClick={() => setChosen(chosen.filter((c) => c !== s))}>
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
      {!done &&
        complete &&
        (item.safetyCritical ? (
          <ConfidenceButtons disabled={false} onPick={submit} />
        ) : (
          <button class="primary" onClick={() => submit()}>
            Kontrolli
          </button>
        ))}
      {done && (
        <Feedback
          item={item}
          correct={done.correct}
          confidentError={!done.correct && done.confidence === 'sure'}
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
