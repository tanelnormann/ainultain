# TCCC pakk: juhend meditsiinilisele ülevaatajale

See fail on mõeldud inimesele, kes vaatab `content/tccc.csv` küsimused meditsiiniliselt üle
(soovitatavalt Kaitseliidu või Kaitseväe TCCC instruktor, sanitar, parameedik või arst).

## Mis seis on

- Tabelis on **60 küsimust** TCCC 1. taseme (ASM, All Service Members) sisust. Raamistik on **MARCH**.
- Küsimused kirjutas **AI (Claude)** avalike allikate põhjal, eesti keeles ja oma sõnadega. Ühtki lauset,
  slaidi ega pilti DHA/JTS-i ega NAEMT-i materjalidest pole kopeeritud.
- Põhiallikas on **CoTCCC TCCC juhend 2026-05-01**. Lisaks: TCCC ASM 2019. aasta oskusjuhendid ja slaidid
  (kohtades, mis 2026. aasta juhendiga ei vastuolu), DD1380 kaardi juhend, KVAK „Esmaabijuhised“ ja mõned
  uuringud väärarusaamade kohta (Baruch 2017, King 2012, PATTS 2018).
- Iga küsimuse veerus `ylevaataja` on praegu **OOTAB ÜLEVAATUST**. Seni näitab äpp avalehel ja iga vastuse
  järel hoiatust, et sisu pole üle vaadatud.
- 31 küsimust on märgitud **ohutuskriitiliseks** (tule all tegutsemine, MARCH-i järjekord, žgutt,
  tamponeerimine, šokk). Neid korratakse sagedamini ja neil on kindlusenupp.

Taustauuring (mis on kindel ja mis lahtine, koos viidetega): projekti kaust `tccc-uuring/`,
fail „TCCC sisu õppeäpi jaoks.md“.

## Kuidas üle vaadata

1. Ava `content/tccc.csv` Excelis, LibreOffice'is või Google Sheetsis (eraldaja semikoolon, UTF-8).
2. Vaata iga rida: küsimus, õige vastus, valed variandid, selgitus ja allikas.
   - Kas õige vastus vastab sellele, mida **Kaitseliidus praegu õpetatakse**?
   - Kas mõni vale variant on tegelikult ka õige (või KL-is õpetatav)?
   - Kas selgitus on õige ja arusaadav?
   - Kas iga vale variandi „Miks?“ selgitus (veerg valede_selgitused) on õige? Need on samas järjekorras nagu valed variandid.
   - Kas terminid sobivad (nt „pingutuspulk“, „kõrgele ja tugevalt“, „taktikalise abi faas“)?
3. Kui rida on korras, kirjuta veergu `ylevaataja` **oma nimi** asemele „OOTAB ÜLEVAATUST“.
4. Kui rida vajab parandust, paranda see või kirjuta märkus. Kui **õige vastus muutub**, tõsta `versioon` ühe võrra.
5. Kui rida tuleb eemaldada, kustuta see. Kui kahtled, jäta pigem välja.

Kui kõik read on ülevaatajaga, kaob äpist hoiatus automaatselt.

## Teemad, mille kohta küsimusi teadlikult EI kirjutatud

Need on kohad, kus avalikud allikad on omavahel vastuolus, muutunud hiljuti või kus pole selge, mis kuulub
laskuri (ASM) tasemele. Palun otsusta, kas ja kuidas neid lisada.

1. **Žguti ümberhindamine ja konverteerimine (muudatus 25-2, 2-tunni reegel).** 2026. aasta juhend ütleb,
   et ASM/CLS ei konverteeri hiljem kui 2 tundi pärast paigaldamist ilma meediku juhiseta. 2019. aasta ASM-i
   kaart aga keelas mittemeedikul žgutti üldse lõdvendada. Kas KL-is tohib mittemeedik žgutti ümber hinnata,
   ümber paigutada või konverteerida? Kas „kell ei nullu“ reegel kehtib?
2. **Tule all pandud žguti asendamine taktikalise abi faasis** (uus žgutt nahale, siis vana lõdvendamine).
   Seotud punktiga 1.
3. **Lõualuu ettetõstmine (jaw thrust).** Muudatus 24-1 eemaldas selle soovituse. Kas see kehtib ka ASM-tasemel
   ja KL-i õppes? Kas lülisambavigastuse kahtlusel küliliasendi erand kehtib veel?
4. **Rindkereplaaster** (ventiiliga, kergitamine halvenemisel) ja **ventiilpingelise õhkrinna tunnused.**
   Kas laskur paneb plaastri ise või tunneb haava ära ja teatab? Kas MK1-s on plaaster?
5. **Ninaneelutoru ja suukaudsed valuvaigistid (CWMP).** Allikad on vastuolus, kas need on ASM või CLS sisu.
6. **Nõeldekompressioon.** CLS+ oskus. Kas pakk peaks seda üldse mainima?
7. **9-line MEDEVAC tellimus ja evakuatsiooni prioriteedid** (URGENT 1 h jne). Milline variant kehtib KL-i SOP-is?
8. **Elustamine.** TCCC: lööklaine- või läbistava trauma korral ilma elumärkideta elustamist ei alustata.
   KVAK ja Terviseamet õpetavad üldist elustamist 30:2. Kuidas neid ühitada?
9. **Lahastamine ja vaagnalahas.** Kas need on laskuri tasemel?
10. **Aktiivne soojendus (HPMK, soojendustekk).** Kas laskur kasutab neid?
11. **Suukaudsed vedelikud** ja **kaelalülide stabiliseerimine** ainult läbistava trauma korral. Need reeglid on
    2024. aasta juhendist, kuid nende sõnastust 2026. aasta juhendis ei kontrollitud.
12. **Allikata parandused:** žgutti ei lõdvendata perioodiliselt, kiivrit ei eemaldata, sööki ei anta. Kui
    neile on allikas, võib need lisada.

## Küsimused, mille juures palun eriti tähelepanu

- `asm-air-teadvuseta` (teadvuseta kannatanu → stabiilne küliliasend). 2026. aasta juhendi järgi, aga Opiqi
  „Maakaitse käsiraamat“ ütleb kopsuhaavaga teadvuseta kannatanu kohta „kõhuli“. Kumb kehtib KL-is?
- `asm-zg-tfc-koht`, `asm-zg-tfc-stsenaarium`: kas KL õpetab „2–3 tolli“ või sentimeetreid?
- `asm-zg-aeg`: KVAK kirjutab kellaaja 24 h süsteemis (nt T1423). Kas KL kasutab sama?
- `asm-zg-ajanorm` ja `asm-zg-loetk` tulevad 2019. aasta ASM-i oskusjuhendist. Kas need standardid kehtivad?
- `asm-zg-enesekindlus`, `asm-zg-sagedasem-viga`, `asm-zg-viivitus`, `asm-zg-improviseeritud`,
  `asm-appi-roll` põhinevad uuringutel, mitte juhendil. Kas sõnastus on õiglane?
- `asm-tamp-aju` ja `asm-silm` selgitustes on põhjendused, mida juhend sõna-sõnalt ei anna.

## Raamistik

Pakk kasutab MARCH-i (tellija otsus). Kaitseliidu sõdurioskuste kursuse õppekava kasutab `<c>ABCDE`-d.
Mõlemas on katastroofiline/massiivne verejooks esimene. Kui KL-i ülevaataja nõuab `<c>ABCDE`-d, tuleb ümber
teha teema „MARCH“ küsimused (8 tk) ja `asm-faas-march`. Teised küsimused on raamistikust sõltumatud.
