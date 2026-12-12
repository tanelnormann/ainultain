import { useState } from 'preact/hooks';
import { ERROR_REPORT_CONTACT } from '../config';
import type { Item } from '../lib/types';

interface Props {
  item: Item;
  correct: boolean | null;
  /** Õige vastus tekstina (järjestuse puhul näidatakse eraldi). */
  answer?: string;
  children?: preact.ComponentChildren;
  confidentError?: boolean;
  onNext: () => void;
}

/** Pärast iga vastust: õige vastus + üks lause selgitust. Kunagi ei pea uuesti vastama. */
export function Feedback({ item, correct, answer, children, confidentError, onNext }: Props) {
  const [reporting, setReporting] = useState(false);
  return (
    <div class="feedback" role="status">
      {correct !== null && (
        <p class={correct ? 'verdict ok' : 'verdict bad'}>{correct ? 'Õige' : 'Vale'}</p>
      )}
      {confidentError && (
        <p class="warn">
          Olid kindel, aga vastus oli vale. Just sellised kohad on kõige ohtlikumad, seepärast tuleb see küsimus
          varsti uuesti.
        </p>
      )}
      {answer !== undefined && (
        <p class="answer">
          <span class="label">Õige vastus:</span> {answer}
        </p>
      )}
      {children}
      <p class="explanation">{item.explanation}</p>
      {item.fieldPractice && (
        <p class="field">
          <span class="label">Harjuta väljas:</span> {item.fieldPractice}
        </p>
      )}
      <p class="source muted small">
        <span class="label">Allikas:</span> {item.source}
        {item.reviewPending && ' (ootab meditsiinilist ülevaatust)'}
      </p>
      <div class="row">
        <button class="primary" onClick={onNext} autoFocus>
          Edasi
        </button>
        <button class="link" onClick={() => setReporting(!reporting)}>
          Teata veast
        </button>
      </div>
      {reporting && (
        <div class="report">
          <p>Kirjuta, mis on valesti, ja lisa see tähis:</p>
          <code>
            {item.id} v{item.version}
          </code>
          <p>
            {ERROR_REPORT_CONTACT
              ? `Saada see aadressile ${ERROR_REPORT_CONTACT}.`
              : 'Saada see sisu eest vastutajale. (Kontakt on veel määramata.)'}
          </p>
          <p class="muted">Äpp ise midagi ei saada.</p>
        </div>
      )}
    </div>
  );
}
