import { useMemo, useState } from 'preact/hooks';
import { shuffleNotIdentity } from '../lib/shuffle';
import type { Confidence, OrderingItem, Outcome } from '../lib/types';
import { ActionBar } from './ActionBar';
import { ConfidenceButtons } from './Confidence';
import { Feedback } from './Feedback';
import { Icon } from './Icon';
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
  const placedRight = chosen.filter((s, i) => s === item.steps[i]).length;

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
      {!done && (
        <p class="muted instruction">
          Puuduta samme õiges järjekorras. Valitud sammu saad tagasi võtta, kui seda uuesti puudutad.
        </p>
      )}
      <ol class="chosen">
        {chosen.map((s, i) => {
          const ok = s === item.steps[i];
          const cls = done ? (ok ? 'step correct' : 'step wrong') : 'step';
          return (
            <li key={s}>
              <button class={cls} disabled={!!done} onClick={() => setChosen(chosen.filter((c) => c !== s))}>
                {done && (
                  <span class="mark" role="img" aria-label={ok ? 'õiges kohas' : 'vales kohas'}>
                    <Icon name={ok ? 'check' : 'x'} />
                  </span>
                )}
                {s}
              </button>
            </li>
          );
        })}
        {!done && remaining.length > 0 && <li class="placeholder-step">{chosen.length + 1}. samm: vali allpool</li>}
      </ol>
      {!done && (
        <ul class="pool" aria-label="Valimata sammud">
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
          action={item.safetyCritical && !confidentError ? <ConfidenceButtons correct={done.correct} onPick={pickConfidence} /> : undefined}
          packTitle={packTitle}
          given={orderText(chosen)}
          onNext={onNext}
        >
          {!done.correct && (
            <p class="partial">
              {placedRight} sammu {item.steps.length}-st oli õiges kohas.
            </p>
          )}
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
