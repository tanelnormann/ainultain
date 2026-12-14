import { useState } from 'preact/hooks';
import type { Pack } from '../lib/types';
import { ActionBar } from './ActionBar';

interface Props {
  packs: Pack[];
  /** Kasutaja valis viimasel ekraanil valdkonna. */
  onSelectPack: (id: string) => void;
  /** Sissejuhatus lõpetati või jäeti vahele. */
  onDone: () => void;
}

const LAST = 2;

/**
 * Sissejuhatus: kolm lühikest ekraani, näidatakse esimesel avamisel.
 * Uuesti saab selle avada lehelt "Mis see äpp on?". Pilte ega animatsiooni pole.
 */
export function Intro({ packs, onSelectPack, onDone }: Props) {
  const [step, setStep] = useState(0);

  return (
    <section class="intro" aria-roledescription="sissejuhatus">
      <header class="intro-head">
        <span class="dots" aria-label={`Samm ${step + 1} / ${LAST + 1}`}>
          {[0, 1, 2].map((i) => (
            <i key={i} class={i === step ? 'on' : ''} />
          ))}
        </span>
        <button class="link" onClick={onDone}>
          Jäta vahele
        </button>
      </header>

      {step === 0 && (
        <div class="intro-body">
          <h2>Õpi vähem, mäleta kauem</h2>
          <p>Äpp küsib iga küsimust uuesti just siis, kui see hakkab ununema.</p>
          <p>
            Valesti läinud küsimus tuleb samas kordamises lõpus veel kord. Õigesti vastatu tuleb tagasi alles mõne
            päeva või nädala pärast.
          </p>
          <p>
            <strong>5–10 minutit päevas on piisav.</strong>
          </p>
        </div>
      )}

      {step === 1 && (
        <div class="intro-body">
          <h2>Ole enda vastu aus</h2>
          <p>Mälukaardil mõtle vastus enne välja, siis vaata ja hinda ise:</p>
          <dl class="grade-list">
            <dt>Ei mäletanud</dt>
            <dd>tuleb kohe uuesti</dd>
            <dt>Raske</dt>
            <dd>meenus vaevaga</dd>
            <dt>Mäletasin</dt>
            <dd>meenus ilma pingutuseta</dd>
            <dt>Lihtne</dt>
            <dd>teadsid kohe</dd>
          </dl>
          <p>Kui arvasid huupi, vajuta „Ei mäletanud“. Muidu ei tule küsimus õigel ajal tagasi.</p>
          <p class="muted small">
            Ohutuskriitilistel küsimustel küsib äpp pärast vastust, kui kindel olid: Kindel, Pole kindel või Joppas.
            Kui olid kindel, aga eksisid, tuleb küsimus eriti ruttu tagasi.
          </p>
        </div>
      )}

      {step === 2 && (
        <div class="intro-body">
          <h2>Vali teema ja alusta</h2>
          <div class="area-chooser" role="group" aria-label="Valdkond">
            {packs.map((p) => (
              <button key={p.id} class="area" onClick={() => onSelectPack(p.id)}>
                {p.area}
                <span class="sub">{p.items.length} küsimust</span>
              </button>
            ))}
          </div>
          <p>Äpp töötab ka ilma võrguta. Kontot pole ja sinu vastuste ajalugu jääb ainult sellesse telefoni.</p>
          <p class="muted small">
            Äpp loeb anonüümselt kokku ainult selle, mitu korda igale küsimusele õigesti või valesti vastati. Kes
            vastas, seda ei saadeta.
          </p>
          <p class="muted small">
            iPhone'is lisa äpp avaekraanile (Jaga, siis „Lisa avaekraanile“), siis ei kao edenemine.
          </p>
        </div>
      )}

      <ActionBar>
        <div class="two-buttons">
          {step > 0 && <button onClick={() => setStep(step - 1)}>Tagasi</button>}
          {step < LAST ? (
            <button class="primary" onClick={() => setStep(step + 1)}>
              Edasi
            </button>
          ) : (
            <button onClick={onDone}>Vali hiljem</button>
          )}
        </div>
      </ActionBar>
    </section>
  );
}
