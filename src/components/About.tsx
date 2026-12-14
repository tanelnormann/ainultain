export function About({ onBack }: { onBack: () => void }) {
  return (
    <section class="about">
      <h2>Mis see äpp on?</h2>
      <p>
        Kordamisäpp, mis küsib asju just siis, kui need hakkavad ununema. Iga vastuse järel näed õiget vastust ja
        lühikest selgitust. Valesti läinud küsimused tulevad hiljem uuesti.
      </p>
      <h3>Mida äpp ei tee</h3>
      <ul>
        <li>Äpp ei õpeta käelisi oskusi. Žguti pealepanekut saab õppida ainult praktiliselt, juhendajaga.</li>
        <li>Äpp ei ole juhend stressiolukorras kasutamiseks.</li>
        <li>"Teadmised värsked" tähendab ainult seda, et sammud on meeles, mitte et oskus on kinnitatud.</li>
      </ul>
      <h3>Privaatsus</h3>
      <ul>
        <li>Kontot pole. Äpp ei tea, kes sa oled.</li>
        <li>Kõik õppimisandmed on ainult selles seadmes. Äpp ei saada neid kuhugi.</li>
        <li>
          Äpp loeb anonüümselt, mitu korda seda avati ja mitu korda valdkonda valiti (GoatCounter, ilma
          küpsisteta). Sinu nime, vastuseid ega tulemusi see ei saada.
        </li>
        <li>Asukohta, reklaami ega jälgivat analüütikat pole.</li>
      </ul>
      <button class="link" onClick={onBack}>
        ← Tagasi
      </button>
    </section>
  );
}
