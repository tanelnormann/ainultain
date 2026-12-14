import { useMemo, useState } from 'preact/hooks';
import { checkFreeText, type FreeTextResult } from '../lib/freetext';
import type { Confidence, FreeTextItem, Outcome } from '../lib/types';
import { ActionBar } from './ActionBar';
import { ConfidenceButtons } from './Confidence';
import { Feedback } from './Feedback';

interface Props {
  item: FreeTextItem;
  onAnswer: (o: Outcome) => void;
  onNext: () => void;
  packTitle?: string;
}

const SELF_GRADES: { grade: 1 | 2 | 3; label: string }[] = [
  { grade: 3, label: 'Õige' },
  { grade: 2, label: 'Osaliselt' },
  { grade: 1, label: 'Vale' }
];

const STATUS_TEXT = { ok: 'olemas', missing: 'puudub', misplaced: 'vales kohas' } as const;

/**
 * Vaba vastus: kasutaja kirjutab vastuse ise (nt raadiosaate).
 * Äpp kontrollib võtmeosad. Kui kõik on olemas õiges järjekorras, on vastus õige.
 * Kui vastuses on keelatud sõna või see on tühi, on vastus vale.
 * Muul juhul näeb kasutaja, mis puudu jäi, võrdleb näidisvastusega ja hindab end ise.
 */
export function FreeText({ item, onAnswer, onNext, packTitle }: Props) {
  const [text, setText] = useState('');
  const [result, setResult] = useState<FreeTextResult | null>(null);
  const [confidentError, setConfidentError] = useState(false);

  /** Kas äpp otsustas ise (õige, tühi või keelatud sõna) või jääb otsus kasutajale. */
  const decided = useMemo(() => {
    if (!result) return null;
    if (result.correct) return { correct: true };
    if (result.empty || result.forbiddenFound.length > 0) return { correct: false };
    return null;
  }, [result]);

  const submit = () => {
    const r = checkFreeText(text, item.keyParts, item.forbidden);
    setResult(r);
    const auto = r.correct ? true : r.empty || r.forbiddenFound.length > 0 ? false : null;
    // Ohutuskriitilisel küsimusel salvestatakse vastus alles pärast kindluse valikut.
    if (auto !== null && !item.safetyCritical) onAnswer({ kind: 'checked', correct: auto });
  };

  const pickConfidence = (confidence: Confidence) => {
    if (!decided) return;
    onAnswer({ kind: 'checked', correct: decided.correct, confidence });
    if (!decided.correct && confidence === 'sure') setConfidentError(true);
    else onNext();
  };

  if (!result) {
    const empty = text.trim() === '';
    return (
      <div class="exercise">
        <p class="muted instruction">
          Kirjuta nii, nagu ütleksid raadios. Kutsungid kirjuta tähestiku sõnadega, numbreid võid kirjutada ka
          numbritena.
        </p>
        <textarea
          class="freetext-input"
          rows={3}
          value={text}
          onInput={(e) => setText((e.target as HTMLTextAreaElement).value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          aria-label="Sinu vastus"
          placeholder="Sinu vastus"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="characters"
          spellcheck={false}
        />
        <ActionBar>
          <button class="primary wide" onClick={submit}>
            {empty ? 'Ei tea, näita vastust' : 'Vasta'}
          </button>
        </ActionBar>
      </div>
    );
  }

  const check = (
    <>
      {!result.empty && (
        <p class="given">
          <span class="label">Sinu vastus:</span> {text.trim()}
        </p>
      )}
      {!result.empty && (
        <ul class="parts" aria-label="Kontrollitud osad">
          {result.parts.map((p, i) => (
            <li key={i} class={`part ${p.status}`}>
              <span class="mark" aria-hidden="true">
                {p.status === 'ok' ? '✓' : p.status === 'missing' ? '✗' : '↕'}
              </span>
              {p.label} <span class="muted small">{STATUS_TEXT[p.status]}</span>
            </li>
          ))}
          {result.forbiddenFound.map((f) => (
            <li key={`x-${f}`} class="part forbidden">
              <span class="mark" aria-hidden="true">
                ✗
              </span>
              {f} <span class="muted small">seda siin ei öelda</span>
            </li>
          ))}
        </ul>
      )}
      <p class="answer">
        <span class="label">Näidisvastus:</span> {item.answer}
      </p>
      {!decided && (
        <p class="self-hint">
          Mõni osa jäi puudu või on vales kohas. Võrdle oma vastust näidisega: kas erinevus on ainult sõnastuses
          või on see sisuline viga?
        </p>
      )}
    </>
  );

  if (decided) {
    return (
      <div class="exercise">
        <Feedback
          item={item}
          correct={decided.correct}
          confidentError={confidentError}
          packTitle={packTitle}
          given={text.trim() || undefined}
          onNext={onNext}
          action={
            item.safetyCritical && !confidentError ? (
              <ConfidenceButtons correct={decided.correct} onPick={pickConfidence} />
            ) : undefined
          }
        >
          {check}
        </Feedback>
      </div>
    );
  }

  return (
    <div class="exercise">
      <Feedback
        item={item}
        correct={null}
        packTitle={packTitle}
        given={text.trim()}
        onNext={onNext}
        action={
          <div>
            <p class="bar-label">Kuidas hindad oma vastust? Ole enda vastu aus.</p>
            <div class="confidence-row">
              {SELF_GRADES.map((g) => (
                <button
                  key={g.grade}
                  class={g.grade === 1 ? 'again' : ''}
                  onClick={() => {
                    onAnswer({ kind: 'self', grade: g.grade });
                    onNext();
                  }}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
        }
      >
        {check}
      </Feedback>
    </div>
  );
}
