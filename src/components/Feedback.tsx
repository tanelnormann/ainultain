import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { ERROR_REPORT_CONTACT } from '../config';
import { buildReportMailto } from '../lib/report';
import type { Item } from '../lib/types';
import { ActionBar } from './ActionBar';
import { Icon } from './Icon';

interface Props {
  item: Item;
  correct: boolean | null;
  /** Õige vastus tekstina (järjestuse puhul näidatakse eraldi). */
  answer?: string;
  children?: ComponentChildren;
  confidentError?: boolean;
  /** Teemapaki nimi veateate jaoks. */
  packTitle?: string;
  /** Kasutaja vastus tekstina veateate jaoks (valikvastus, järjestus). */
  given?: string;
  /** Miks kasutaja valitud vale variant on vale (valikvastus, tabelis valede_selgitused). */
  whyWrong?: string;
  onNext: () => void;
  /** Nupuriba sisu „Edasi“ asemel (mälukaardil hindenupud). */
  action?: ComponentChildren;
}

/** Pärast iga vastust: õige vastus + üks lause selgitust. Kunagi ei pea uuesti vastama. */
export function Feedback({ item, correct, answer, children, confidentError, packTitle, given, whyWrong, onNext, action }: Props) {
  const [reporting, setReporting] = useState(false);
  const mailto = buildReportMailto({ contact: ERROR_REPORT_CONTACT, item, packTitle, correct, given });
  return (
    <div class="feedback" role="status">
      {correct !== null && (
        <p class={correct ? 'verdict ok' : 'verdict bad'}>
          <Icon name={correct ? 'check' : 'x'} />
          {correct ? 'Õige' : 'Vale'}
        </p>
      )}
      {answer !== undefined && (
        <p class="answer">
          <span class="label">Õige vastus:</span> {answer}
        </p>
      )}
      {correct === false && whyWrong && (
        <div class="why-text">
          <p class="label">Miks sinu vastus on vale?</p>
          <p>{whyWrong}</p>
          {item.reviewPending && <p class="muted small">Ootab meditsiinilist ülevaatust.</p>}
        </div>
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
        {item.reviewPending && ' (ootab ülevaatust)'}
      </p>
      {mailto ? (
        <a class="link" href={mailto} onClick={() => setReporting(true)}>
          Teata veast
        </a>
      ) : (
        <button class="link" onClick={() => setReporting(!reporting)}>
          Teata veast
        </button>
      )}
      {reporting && (
        <div class="report">
          {mailto ? (
            <p>
              Avaneb e-kiri, kus küsimus on juba kirjas. Kirjuta, mis on valesti või miks vastasid nii, ja saada.
              Kui e-posti rakendus ei avanenud, saada kiri aadressile <span class="contact">{ERROR_REPORT_CONTACT}</span>{' '}
              ja lisa see tähis:
            </p>
          ) : (
            <p>Kirjuta, mis on valesti, ja lisa see tähis:</p>
          )}
          <code>
            {item.id} v{item.version}
          </code>
          {!mailto && <p>Saada see sisu eest vastutajale. (Kontakt on veel määramata.)</p>}
          <p class="muted">Äpp ise midagi ei saada. Kiri läheb sinu enda e-postist.</p>
        </div>
      )}
      <ActionBar>
        {confidentError && (
          <p class="warn bar-warn">
            <Icon name="alert" />
            Olid kindel, aga vastus oli vale. Just sellised kohad on kõige ohtlikumad, seepärast tuleb see küsimus
            varsti uuesti.
          </p>
        )}
        {action ?? (
          <button class="primary wide" onClick={onNext} autoFocus>
            Edasi
          </button>
        )}
      </ActionBar>
    </div>
  );
}
