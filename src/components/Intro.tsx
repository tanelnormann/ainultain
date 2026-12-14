import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import type { Pack } from '../lib/types';
import { ActionBar } from './ActionBar';

interface Props {
  packs: Pack[];
  /** Kasutaja valis viimasel ekraanil valdkonna. */
  onSelectPack: (id: string) => void;
  /** Sissejuhatus lõpetati või jäeti vahele. */
  onDone: () => void;
}

/**
 * Sissejuhatus: mitu lühikest ekraani, mis selgitavad, mis äpp on ja kuidas see töötab.
 * Näidatakse esimesel avamisel. Uuesti saab selle avada lehelt "Mis see äpp on?". Pilte ega animatsiooni pole.
 */
export function Intro({ packs, onSelectPack, onDone }: Props) {
  const [step, setStep] = useState(0);
  // Iga ekraan algab ülevalt (pikemad ekraanid võivad olla alla keritud).
  useEffect(() => window.scrollTo(0, 0), [step]);

  const screens: ComponentChildren[] = [
    <>
      <h2>Mis see äpp on?</h2>
      <p>
        Ainult Ain on kordamisäpp Kaitseliidu väljaõppe teooria meeldejätmiseks. Praegu on teemad:
      </p>
      <ul>
        {packs.map((p) => (
          <li key={p.id}>
            <strong>{p.area}:</strong> {p.title}, {p.items.length} küsimust
          </li>
        ))}
      </ul>
      <p>Teemasid tuleb juurde.</p>
      <p>
        Äpp aitab meeles hoida seda, mida väljaõppes õppisid. Käelisi oskusi, näiteks žguti pealepanekut, see ei
        õpeta. Neid saab harjutada ainult praktiliselt, juhendajaga.
      </p>
      <p>Kontot ega sisselogimist pole.</p>
    </>,

    <>
      <h2>Õpi vähem, mäleta kauem</h2>
      <p>
        Äpp jälgib iga küsimuse kohta, kui hästi sa seda mäletad, ja küsib seda uuesti just siis, kui see hakkab
        ununema. Ajastuse arvutab FSRS, avatud kordamisalgoritm, mida kasutab ka näiteks Anki.
      </p>
      <ul>
        <li>
          <strong>Vale vastus:</strong> küsimus tuleb samas kordamises lõpus veel kord ja lähiajal uuesti.
        </li>
        <li>
          <strong>Õige vastus:</strong> vahe kasvab iga korraga, päevadest nädalate ja kuudeni.
        </li>
        <li>
          <strong>Ohutuskriitilised küsimused</strong> tulevad sagedamini. Neid püüab äpp hoida meeles 93%
          tõenäosusega, teisi 80%.
        </li>
      </ul>
      <p>
        Üks kordamine kestab 2, 5 või 10 minutit. Küsimused tulevad juhuslikus järjekorras.{' '}
        <strong>5–10 minutit päevas on piisav.</strong>
      </p>
      <p class="muted small">
        Avalehel näed iga alateema seisu: Alustamata, Õpid, Aeg korrata või Teadmised värsked.
      </p>
    </>,

    <>
      <h2>Kolme sorti küsimusi</h2>
      <p>
        <strong>Valikvastus:</strong> vali õige variant.
        <br />
        <strong>Järjestamine:</strong> pane sammud õigesse järjekorda.
        <br />
        <strong>Mälukaart:</strong> mõtle vastus enne välja, siis vaata ja hinda ise:
      </p>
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
      <p>Kui pakkusid huupi, vajuta „Ei mäletanud“. Muidu ei tule küsimus õigel ajal tagasi.</p>
      <p>
        Pärast iga vastust näed õiget vastust, lühikest selgitust ja allikat. Mõnel küsimusel on ka „Harjuta
        väljas“: mida saab väljaõppes käega proovida.
      </p>
    </>,

    <>
      <h2>Kui kindel olid?</h2>
      <p>
        Ohutuskriitiliste valik- ja järjestamisküsimuste järel küsib äpp, kui kindel olid. Vastus salvestub alles
        siis, kui oled valinud.
      </p>
      <dl class="grade-list">
        <dt>Kindel</dt>
        <dd>teadsid vastust</dd>
        <dt>Pole kindel</dt>
        <dd>kahtlesid</dd>
        <dt>Lihtsalt joppas</dt>
        <dd>pakkusid huupi ja läks õigesti</dd>
        <dt>Pakkusin huupi</dt>
        <dd>pakkusid huupi ja läks valesti</dd>
      </dl>
      <p>
        Kui vastasid õigesti, aga polnud kindel või lihtsalt joppas, tuleb küsimus varem tagasi, sest mälu on veel habras.
      </p>
      <p>
        Kõige ohtlikum on olla kindel ja eksida. Siis näitab äpp hoiatust ja küsimus tuleb järgmisel kordamisel
        esimeste seas tagasi.
      </p>
      <p>
        <strong>Ole enda vastu aus.</strong> Ainult siis tulevad küsimused õigel ajal tagasi.
      </p>
    </>,

    <>
      <h2>Töötab ka ilma võrguta</h2>
      <p>
        Pärast esimest avamist töötab äpp ka ilma võrguta, näiteks metsas või lennukirežiimis. Küsimused on
        telefonis.
      </p>
      <p>
        Sinu edenemine on ainult selles telefonis ja selles brauseris. Kui vahetad telefoni, tee enne varukoopia:
        avalehel „Andmed ja varukoopia“.
      </p>
      <p>Lisa äpp avaekraanile, siis avaneb see nagu tavaline äpp ja edenemine ei kao:</p>
      <ul>
        <li>
          <strong>iPhone (Safari):</strong> Jaga, siis „Lisa avaekraanile“.
        </li>
        <li>
          <strong>Android (Chrome):</strong> menüü ⋮, siis „Lisa avaekraanile“ või „Installi rakendus“.
        </li>
      </ul>
    </>,

    <>
      <h2>Mida äpp saadab</h2>
      <p>
        Et näha, kas äppi kasutatakse ja millised küsimused on rasked, saadab äpp anonüümsed loendused teenusesse
        GoatCounter:
      </p>
      <ul>
        <li>äpi avamine,</li>
        <li>valdkonna valik,</li>
        <li>iga vastuse kohta küsimuse tähis ja kas vastus oli õige või vale.</li>
      </ul>
      <p>
        Sinu nime, seadme tunnust, valitud vastusevarianti ega edenemist ei saadeta. Küpsiseid pole. Nagu iga
        veebileht, näeb GoatCounter brauseri tüüpi ja ligikaudset riiki, aga IP-aadressi ei salvesta. Ilma võrguta
        tehtud vastused saadetakse, kui võrk tagasi tuleb.
      </p>
      <p>
        <strong>Teata veast.</strong> Iga vastuse all on nupp „Teata veast“. See avab e-kirja, kus küsimus, õige
        vastus ja sinu vastus on juba kirjas. Kirjuta juurde, mis on valesti või miks vastasid nii. Kiri läheb äpi
        tegijale sinu enda e-posti aadressilt.
      </p>
    </>,

    <>
      <h2>Vali teema ja alusta</h2>
      <div class="area-chooser" role="group" aria-label="Valdkond">
        {packs.map((p) => (
          <button key={p.id} class="area" onClick={() => onSelectPack(p.id)}>
            {p.area}
            <span class="sub">
              {p.items.length} küsimust · {p.reviewPending ? 'ootab ülevaatust' : 'kontrollitud'}
            </span>
          </button>
        ))}
      </div>
      <p>
        Küsimused on koostatud avalike juhendite ja käsiraamatute põhjal. Allikas on kirjas iga vastuse all.
      </p>
      {packs
        .filter((p) => p.reviewPending)
        .map((p) => (
          <p key={p.id}>Teema „{p.area}“ küsimusi pole veel asjatundja üle vaadanud.</p>
        ))}
      <p>
        <strong>Kui midagi erineb sellest, mida instruktor õpetab, kehtib instruktori õpetus.</strong>
      </p>
      <p class="muted small">
        Selle seletuse leiad hiljem avalehelt: „Mis see äpp on?“, siis „Näita sissejuhatust uuesti“.
      </p>
    </>
  ];
  const last = screens.length - 1;

  return (
    <section class="intro" aria-roledescription="sissejuhatus">
      <header class="intro-head">
        <span class="dots" aria-label={`Samm ${step + 1} / ${last + 1}`}>
          {screens.map((_, i) => (
            <i key={i} class={i === step ? 'on' : ''} />
          ))}
        </span>
        <button class="link" onClick={onDone}>
          Jäta vahele
        </button>
      </header>

      <div class="intro-body">{screens[step]}</div>

      <ActionBar>
        <div class="two-buttons">
          {step > 0 && <button onClick={() => setStep(step - 1)}>Tagasi</button>}
          {step < last ? (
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
