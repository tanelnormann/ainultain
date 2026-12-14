# Kordamine

Iseõppe kordamisäpp Kaitseliidu üksikvõitlejale. Esimene teema on **TCCC** (taktikaline lahingumeditsiin).

> **NB: sisu ootab meditsiinilist ülevaatust.** Failis `content/tccc.csv` on 60 TCCC ASM-taseme küsimust
> (raamistik MARCH, alus CoTCCC TCCC juhend 2026-05-01). Need on AI kirjutatud mustand, mida meditsiinitaustaga
> inimene pole veel kontrollinud, ja need ei ole ametlik õppematerjal. Äpp näitab seda hoiatust seni, kuni
> igal real on ülevaataja nimi. Ülevaataja juhend: [content/ULEVAATAJALE.md](content/ULEVAATAJALE.md).

## Mis see on

Äpp küsib asju just siis, kui need hakkavad ununema, ja näitab pärast iga vastust õiget vastust koos
ühe lause selgitusega. See põhineb kahel kõige paremini tõendatud õppimisvõttel: meenutamisharjutusel ja
hajutatud kordamisel.

- **Küsimus enne selgitust.** Iga vastuse järel näed õiget vastust ja selgitust. "Vasta, kuni õige" tsüklit pole.
- **Ajastatud kordamine (FSRS).** Valesti läinud küsimus tuleb samas sessioonis korra uuesti ja edaspidi
  sagedamini. Õigesti vastatud küsimuste vahed kasvavad päevadest kuudeni.
- **Ohutuskriitiline sisu** (žgutt, MARCH jne) tuleb sagedamini ette: soovitud meenumismäär on 0,93,
  muul sisul 0,80.
- **Kolm harjutusetüüpi:** mälukaart koos enesehindamisega, valikvastus (alati tagasisidega) ja järjestamine.
- **Kindlusenupp** ("Kindel / Ebakindel / Arvasin") ohutuskriitilistel küsimustel. Kui olid kindel, aga
  eksisid, tuleb see küsimus järjekorras ettepoole.
- **Valmisolek teemade kaupa** põhineb meenumise tõenäosusel, mitte punktidel. Äpp ütleb "teadmised värsked",
  mitte kunagi "oskus kinnitatud".
- **Sessiooni pikkus** 2, 5 või 10 minutit. Sessiooni võib igal hetkel katkestada, iga vastus salvestub kohe.
- **Vigade ülevaade** sessiooni lõpus, tasuta ja ilma karistuseta.
- **Varukoopia faili** ja taastamine failist.

Mida äpis teadlikult **ei ole**: seeriad koos nullimisega, elud/südamed, edetabelid, punktid, märgid,
kiiruspunktid, kontod, server, analüütika, asukoht, välised fondid ja CDN-id.

Äpp **ei õpeta käelisi oskusi**. Iga küsimuse juures võib olla märge "Harjuta väljas", mis ütleb, mida tuleb
harjutada praktiliselt, juhendajaga.

## Käivitamine

Vaja on [Node.js](https://nodejs.org/) versiooni 20 või uuemat.

```bash
npm install         # esimesel korral, laeb vajalikud teegid
npm run dev         # käivitab arendusserveri, ava brauseris näidatud aadress
npm test            # käivitab testid
npm run build       # teeb valmis äpi kausta dist/
npm run preview     # näitab valmis äppi (nagu see oleks päriselt üleval)
```

Kaust `dist/` on valmis äpp: tavalised failid, mida saab panna ükskõik millisele staatilisele veebimajutusele.

**GitHub Pages:** iga muudatus `main` harus pannakse automaatselt üles aadressile
<https://tanelnormann.github.io/kordamine/> (`.github/workflows/pages.yml`). Selleks peab repo
Settings → Pages → Source olema **GitHub Actions**.

Pärast esimest avamist töötab äpp ka ilma võrguta ja seda saab telefonis lisada avakuvale.

## Sisu lisamine

Sisu kirjutatakse tabelisse, mitte koodi. Programmeerimist pole vaja.

1. Ava `content/tccc.csv` Excelis, LibreOffice'is või Google Sheetsis.
2. Lisa või muuda ridu (üks rida = üks küsimus). Salvesta CSV-na (UTF-8, eraldaja semikoolon või koma).
3. Kontrolli: `npm run check-content`. See ütleb rea kaupa, mis on puudu või vale.
4. `npm run dev` või `npm run build` teeb tabelist automaatselt äpi sisufaili `public/content/pakk.json`.

### Veerud

| Veerg | Mis sinna käib |
|---|---|
| `id` | Püsiv tähis, nt `tccc-zgutt-aeg`. Ainult väiketähed a–z, numbrid ja `-`. **Ära muuda hiljem.** |
| `versioon` | Algab 1-st. Tõsta ainult siis, kui **õige vastus muutub**: siis alustavad kõik selle küsimuse kordamist otsast. Kirjavea parandus versiooni ei tõsta. |
| `tyyp` | `kaart` (mälukaart), `valik` (valikvastus) või `jarjestus` (järjestamine) |
| `teema` | Nt `MARCH`, `Verejooks`. Valmisolekut näidatakse teemade kaupa. |
| `ohutuskriitiline` | `jah` või `ei`. "Jah" tähendab sagedasemat kordamist ja kindlusenuppu. |
| `kysimus` | Küsimus |
| `vastus` | Kaardi vastus või valikküsimuse õige variant |
| `valed_variandid` | Ainult valikküsimusel: vähemalt 2 valet varianti, eraldajaks `\|` |
| `sammud` | Ainult järjestusel: vähemalt 3 sammu **õiges järjekorras**, eraldajaks `\|`. Äpp segab need ise. |
| `selgitus` | Üks lause, miks vastus on selline. Näidatakse pärast igat vastust. |
| `valjas_harjutada` | Valikuline: mida tuleb harjutada praktiliselt, juhendajaga |
| `allikas` | Kust info pärit on (avalik juhend, peatükk) |
| `autor` | Kes küsimuse kirjutas |
| `ylevaataja` | Kes selle üle vaatas. **Peab olema autorist erinev inimene.** Meditsiinisisu puhul meditsiinitaustaga. Kuni ülevaatus on tegemata, on siin `OOTAB ÜLEVAATUST` ja äpp näitab hoiatust. |
| `yle_vaadata_hiljemalt` | Kuupäev kujul `AAAA-KK-PP`. Pärast seda annab kontroll hoiatuse. |

Paki nimi ja kirjeldus on failis `content/tccc.meta.json`. Kui sisu on päris (mitte näidis), pane sinna
`"placeholder": false`. Siis keelab kontroll sõna PLACEHOLDER tabelis, et näidisküsimused kogemata päris
pakki ei jääks.

### Head küsimused

- Üks küsimus = üks asi. Lühike ja ühemõtteline.
- Valed variandid peavad olema usutavad, aga selgelt valed.
- Selgitus ütleb **miks**, mitte ei korda vastust.
- Käsiraamatut ei kopeerita äppi. See tehakse ümber küsimusteks.

## OPSEC reeglid sisule

Äpp on avalik: kõik selle sisu jõuab igaühe telefoni ja ka "peidetud" aadress on avalik. Seepärast:

1. **AK-materjali äppi ei panda.** Mitte kunagi, mitte osaliselt, mitte ümber sõnastatult. AK-mooduli
   lisamiseks on vaja juurdepääsukontrolli ja Kaitseliidu kirjalikku luba. Kontroll peatub, kui leiab
   tabelist märke "AK" või "asutusesiseseks kasutamiseks".
2. **Ainult avalikult levitatav sisu:** avalikud käsiraamatud ja juhised, üldised protseduurid, väljamõeldud
   näited ja stsenaariumid.
3. **Ei mingeid päris üksusi, kutsungeid, sagedusi, asukohti, koordinaate, õppuste kuupäevi ega varustuse
   koguseid.** Kontroll hoiatab, kui näeb midagi sageduse, kuupäeva või koordinaadi sarnast. "Pakk järgmiseks
   õppuseks", mitte "Õppus X, 14.03, Kambja".
4. **Kahe inimese reegel:** iga küsimuse kirjutab autor ja vaatab üle valdkonna ekspert. Meditsiinisisu
   vaatab üle meditsiinitaustaga inimene.
5. **Kahtluse korral jäta välja** ja küsi Kaitseliidult.

Automaatne kontroll püüab kinni ainult kõige ilmsemad vead. See ei asenda inimese ülevaatust.

## Privaatsus

- Kontot pole. Äpp ei tea, kes kasutaja on.
- Kõik andmed (kordamise ajalugu) on ainult kasutaja seadmes, brauseri IndexedDB-s. Midagi ei saadeta välja.
- Asukohta, analüütikat, reklaami, crash-raporteid, väliseid fonte ega CDN-e pole. Brauseri turvareegel
  (Content-Security-Policy) keelab äpil üldse teiste serveritega ühendust võtta.
- "Teata veast" nupp ei saada midagi, vaid näitab tähist, mille kasutaja saab ise edasi saata.
- Varukoopia fail sisaldab ainult küsimuste tähiseid ja kordamise aegu.

## Tehniline ülesehitus

- **Vite + TypeScript + Preact**, väike ja kiire veebiäpp (PWA).
- **ts-fsrs** ajastab kordamist (FSRS-algoritm, vaikeparameetrid).
- **Service Worker** (vite-plugin-pwa) salvestab äpi ja sisu seadmesse, nii et see töötab ilma võrguta.
- **IndexedDB** (idb) hoiab edenemist.
- Sisu: `content/*.csv` → `scripts/csv-to-json.mjs` → `public/content/pakk.json`.

```
content/              sisutabel (CSV) ja paki kirjeldus
scripts/              tabelist JSON-i tegemine ja kontroll
src/lib/              ajastus, kordamisjärjekord, valmisolek, salvestus, varukoopia
src/components/       ekraanid ja harjutusetüübid
tests/                testid
```

## Veel tegemata / otsustamata

- **TO FILL IN:** kuhu saata sisuvead (`src/config.ts`, `ERROR_REPORT_CONTACT`).
- **TO FILL IN:** meditsiiniline ülevaataja TCCC pakile (vt `content/ULEVAATAJALE.md`).
- Kes on andmekaitse mõttes vastutav.
- Raporti järgmise etapi asjad: ettevalmistuspakk enne õppust (sihtkuupäevaga), pildilt koha leidmine,
  nädalane meeldetuletus, QR-varukoopia.
- Pilootkatse 5–10 kasutajaga 4–6 nädalat.
