export function About({ onBack, onIntro }: { onBack: () => void; onIntro: () => void }) {
  return (
    <section class="about">
      <h2>Mis see äpp on?</h2>
      <p>
        Kordamisäpp, mis küsib asju just siis, kui need hakkavad ununema. Iga vastuse järel näed õiget vastust ja
        lühikest selgitust. Valesti läinud küsimused tulevad hiljem uuesti.
      </p>
      <p>
        <strong>See ei ole Kaitseliidu ametlik äpp.</strong>
      </p>
      <button onClick={onIntro}>Näita sissejuhatust uuesti</button>
      <h3>Mida äpp ei tee</h3>
      <ul>
        <li>Äpp ei õpeta käelisi oskusi. Žguti pealepanekut saab õppida ainult praktiliselt, juhendajaga.</li>
        <li>Äpp ei ole juhend stressiolukorras kasutamiseks.</li>
        <li>"Teadmised värsked" tähendab ainult seda, et sammud on meeles, mitte et oskus on kinnitatud.</li>
      </ul>
      <h3>Privaatsus</h3>
      <ul>
        <li>Kontot pole. Äpp ei tea, kes sa oled.</li>
        <li>Sinu õppimise ajalugu ja varukoopia on ainult selles seadmes.</li>
        <li>
          Äpp loeb anonüümselt kokku, mitu korda seda avati, mitu korda valdkonda valiti ja mitu korda igale
          küsimusele vastati õigesti või valesti (GoatCounter, ilma küpsisteta). Nii näeme, millised küsimused on
          rasked. Kes vastas või millise variandi valisid, see ei lähe kuhugi. Ilma võrguta tehtud vastused
          saadetakse siis, kui võrk tagasi tuleb.
        </li>
        <li>Asukohta, reklaami ega jälgivat analüütikat pole.</li>
      </ul>
      <button class="link" onClick={onBack}>
        ← Avaleht
      </button>
    </section>
  );
}
