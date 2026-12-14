// Sisutabeli (CSV) lugemine, kontroll ja teisendamine äpi JSON-iks.
// Kasutavad nii käsk `npm run content` kui ka testid.

/** Veergude nimed tabelis. Täpitähti päistes ei kasutata, et Excel neid ei rikuks. */
export const COLUMNS = [
  'id',
  'versioon',
  'tyyp',
  'teema',
  'ohutuskriitiline',
  'kysimus',
  'vastus',
  'valed_variandid',
  'valede_selgitused',
  'sammud',
  'selgitus',
  'valjas_harjutada',
  'allikas',
  'autor',
  'ylevaataja',
  'yle_vaadata_hiljemalt',
  'votmesonad'
];

/**
 * Veerud, mis võivad tabelist puududa (vanemad tabelid ilma nendeta töötavad edasi).
 * valede_selgitused: iga vale variandi kohta lühike põhjendus, miks see on vale. Samas järjekorras
 * nagu valed_variandid ja samuti eraldajaga |. Äpp näitab seda nupu „Miks minu vastus on vale?“ taga.
 * votmesonad: vaba vastuse küsimuse võtmeosad.
 */
export const OPTIONAL_COLUMNS = ['valede_selgitused', 'votmesonad'];

/**
 * Kui veerus "ylevaataja" on "OOTAB ÜLEVAATUST" (või muu "ootab ..." tekst), pole küsimust veel
 * üle vaadatud. Äpp näitab siis selget hoiatust. Ülevaataja asendab selle oma nimega.
 */
export const REVIEW_PENDING = /^ootab\b/i;

const TYPE_MAP = {
  kaart: 'flashcard',
  valik: 'mcq',
  jarjestus: 'ordering',
  vaba: 'freetext'
};

const REQUIRED = [
  'id',
  'versioon',
  'tyyp',
  'teema',
  'ohutuskriitiline',
  'kysimus',
  'selgitus',
  'allikas',
  'autor',
  'ylevaataja',
  'yle_vaadata_hiljemalt'
];

/**
 * Loeb CSV teksti ridadeks. Toetab jutumärkides välju (ka reavahetuse ja
 * eraldajaga), topeltjutumärke ("") ning eraldajana koma või semikoolonit.
 * Eesti Excel salvestab CSV tavaliselt semikooloniga, seega tuvastame selle päisest.
 * @param {string} text
 * @returns {string[][]}
 */
export function parseCsv(text) {
  const src = text.replace(/^﻿/, '');
  const firstLine = src.split(/\r?\n/, 1)[0] ?? '';
  const delimiter = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ';' : ',';

  /** @type {string[][]} */
  const rows = [];
  /** @type {string[]} */
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  // Tühjad read välja
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

/**
 * Lihtne OPSEC-kontroll. See EI asenda inimese ülevaatust, vaid püüab kinni
 * kõige ilmsemad vead. "errors" peatavad teisenduse, "warnings" ainult hoiatavad.
 * @param {string} text
 * @returns {{errors: string[], warnings: string[]}}
 */
export function opsecScan(text) {
  /** @type {string[]} */
  const errors = [];
  /** @type {string[]} */
  const warnings = [];
  if (/\bAK\b/.test(text) || /asutusesiseseks\s+kasutamiseks/i.test(text)) {
    errors.push('sisaldab AK-märget ("AK" või "asutusesiseseks kasutamiseks"). AK-sisu ei tohi avalikku äppi panna.');
  }
  if (/\b\d+([.,]\d+)?\s?(MHz|kHz|GHz)\b/i.test(text)) {
    warnings.push('näib sisaldavat raadiosagedust. Päris sagedusi äppi ei panda.');
  }
  if (/\b\d{1,2}\.\d{1,2}\.(\d{2}|\d{4})\b/.test(text)) {
    warnings.push('näib sisaldavat kuupäeva. Õppuste kuupäevi äppi ei panda.');
  }
  if (/\b\d{2}[A-Z]\s?[A-Z]{2}\s?\d{4,10}\b/.test(text)) {
    warnings.push('näib sisaldavat MGRS-koordinaati. Päris asukohti äppi ei panda.');
  }
  return { errors, warnings };
}

/** @param {string} s */
function splitList(s) {
  return s
    .split('|')
    .map((x) => x.trim())
    .filter((x) => x !== '');
}

/**
 * "KUTSUNG | SIIN/THIS IS | KUULDEL" -> [["KUTSUNG"], ["SIIN", "THIS IS"], ["KUULDEL"]].
 * @param {string} s
 * @returns {string[][]}
 */
export function parseKeyParts(s) {
  return s
    .split('|')
    .map((p) =>
      p
        .split('/')
        .map((x) => x.trim())
        .filter((x) => x !== '')
    )
    .filter((p) => p.length > 0);
}

/** @param {string} s */
function parseBool(s) {
  const v = s.trim().toLowerCase();
  if (['jah', 'ja', 'true', '1', 'x'].includes(v)) return true;
  if (['ei', 'false', '0', ''].includes(v)) return false;
  return null;
}

/**
 * Teisendab CSV ridadest äpi küsimused. Tagastab vead ja hoiatused rea kaupa.
 * @param {string} csvText
 * @param {{today?: string, placeholderPack?: boolean}} [opts]
 *   today kujul AAAA-KK-PP (testide jaoks); placeholderPack lubab sõna PLACEHOLDER
 */
export function convertCsv(csvText, opts = {}) {
  const today = opts.today ?? new Date().toISOString().slice(0, 10);
  const placeholderPack = opts.placeholderPack === true;
  const rows = parseCsv(csvText);
  /** @type {string[]} */
  const errors = [];
  /** @type {string[]} */
  const warnings = [];
  /** @type {any[]} */
  const items = [];

  if (rows.length === 0) {
    return { items, errors: ['Tabel on tühi.'], warnings };
  }

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const missingCols = COLUMNS.filter((c) => !header.includes(c) && !OPTIONAL_COLUMNS.includes(c));
  if (missingCols.length > 0) {
    return { items, errors: [`Tabelist puuduvad veerud: ${missingCols.join(', ')}`], warnings };
  }

  const seen = new Set();
  rows.slice(1).forEach((cells, idx) => {
    const line = idx + 2; // tabeli reanumber (päis on rida 1)
    /** @type {Record<string, string>} */
    const r = {};
    header.forEach((h, i) => {
      r[h] = (cells[i] ?? '').trim();
    });
    const where = `Rida ${line}${r.id ? ` (${r.id})` : ''}`;
    const rowErrors = [];

    for (const col of REQUIRED) {
      if (!r[col]) rowErrors.push(`${where}: veerg "${col}" on tühi.`);
    }

    if (r.id && !/^[a-z0-9][a-z0-9-]*$/.test(r.id)) {
      rowErrors.push(`${where}: id tohib sisaldada ainult väiketähti a-z, numbreid ja sidekriipsu.`);
    }
    if (r.id && seen.has(r.id)) rowErrors.push(`${where}: id "${r.id}" on juba kasutusel.`);
    seen.add(r.id);

    const version = Number(r.versioon);
    if (r.versioon && (!Number.isInteger(version) || version < 1)) {
      rowErrors.push(`${where}: versioon peab olema täisarv alates 1.`);
    }

    const type = TYPE_MAP[/** @type {keyof typeof TYPE_MAP} */ (r.tyyp?.toLowerCase())];
    if (r.tyyp && !type) {
      rowErrors.push(`${where}: tundmatu tüüp "${r.tyyp}". Lubatud: kaart, valik, jarjestus, vaba.`);
    }

    const safety = parseBool(r.ohutuskriitiline ?? '');
    if (safety === null) rowErrors.push(`${where}: ohutuskriitiline peab olema "jah" või "ei".`);

    if (r.yle_vaadata_hiljemalt) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(r.yle_vaadata_hiljemalt)) {
        rowErrors.push(`${where}: yle_vaadata_hiljemalt peab olema kujul AAAA-KK-PP.`);
      } else if (r.yle_vaadata_hiljemalt < today) {
        warnings.push(`${where}: ülevaatuse tähtaeg (${r.yle_vaadata_hiljemalt}) on möödas.`);
      }
    }

    if (r.autor && r.ylevaataja && r.autor.toLowerCase() === r.ylevaataja.toLowerCase()) {
      rowErrors.push(`${where}: autor ja ülevaataja peavad olema eri inimesed (kahe inimese reegel).`);
    }

    /** @type {any} */
    const item = {
      id: r.id,
      version,
      type,
      topic: r.teema,
      safetyCritical: safety === true,
      question: r.kysimus,
      explanation: r.selgitus,
      source: r.allikas,
      author: r.autor,
      reviewer: r.ylevaataja,
      reviewPending: REVIEW_PENDING.test(r.ylevaataja ?? ''),
      reviewBy: r.yle_vaadata_hiljemalt
    };
    if (r.valjas_harjutada) item.fieldPractice = r.valjas_harjutada;

    if (type === 'flashcard') {
      if (!r.vastus) rowErrors.push(`${where}: kaardil peab olema "vastus".`);
      item.answer = r.vastus;
    } else if (type === 'mcq') {
      const distractors = splitList(r.valed_variandid ?? '');
      if (!r.vastus) rowErrors.push(`${where}: valikküsimusel peab olema "vastus" (õige variant).`);
      if (distractors.length < 2) {
        rowErrors.push(`${where}: valikküsimusel peab olema vähemalt 2 valet varianti (eraldajaks |).`);
      }
      if (distractors.includes(r.vastus)) rowErrors.push(`${where}: õige vastus on ka valede variantide hulgas.`);
      item.answer = r.vastus;
      item.distractors = distractors;
      const notes = (r.valede_selgitused ?? '').split('|').map((x) => x.trim());
      if (r.valede_selgitused) {
        if (notes.length !== distractors.length) {
          rowErrors.push(
            `${where}: valede_selgitused: ${notes.length} selgitust, aga ${distractors.length} valet varianti. ` +
              'Iga vale variandi kohta peab olema üks selgitus samas järjekorras (eraldajaks |).'
          );
        } else if (notes.some((n) => n === '')) {
          rowErrors.push(`${where}: valede_selgitused: mõni selgitus on tühi.`);
        } else {
          /** @type {Record<string, string>} */
          const whyWrong = {};
          distractors.forEach((d, i) => {
            whyWrong[d] = notes[i];
          });
          item.whyWrong = whyWrong;
        }
      }
    } else if (type === 'ordering') {
      const steps = splitList(r.sammud ?? '');
      if (steps.length < 3) rowErrors.push(`${where}: järjestusülesandel peab olema vähemalt 3 sammu (eraldajaks |).`);
      if (new Set(steps).size !== steps.length) rowErrors.push(`${where}: järjestuse sammud peavad olema erinevad.`);
      item.steps = steps;
    } else if (type === 'freetext') {
      // vastus = näidisvastus; votmesonad = osad õiges järjekorras (| vahel, lubatud kujud / vahel);
      // valed_variandid = sõnad, mis teevad vastuse alati valeks (nt KORDA).
      const keyParts = parseKeyParts(r.votmesonad ?? '');
      if (!r.vastus) rowErrors.push(`${where}: vaba vastuse küsimusel peab olema "vastus" (näidisvastus).`);
      if (keyParts.length === 0) {
        rowErrors.push(`${where}: vaba vastuse küsimusel peavad olema "votmesonad" (osad eraldajaga |).`);
      }
      item.answer = r.vastus;
      item.keyParts = keyParts;
      item.forbidden = splitList(r.valed_variandid ?? '');
    }

    if (type && type !== 'mcq' && r.valede_selgitused) {
      rowErrors.push(`${where}: valede_selgitused sobib ainult valikküsimusele (tyyp "valik").`);
    }

    if (!placeholderPack && /PLACEHOLDER/i.test(Object.values(r).join(' '))) {
      rowErrors.push(`${where}: sisaldab sõna PLACEHOLDER, aga pakk pole näidispakk (meta.json "placeholder": false).`);
    }

    const scan = opsecScan(Object.values(r).join(' \n '));
    scan.errors.forEach((e) => rowErrors.push(`${where}: OPSEC: ${e}`));
    scan.warnings.forEach((w) => warnings.push(`${where}: OPSEC: ${w}`));

    if (rowErrors.length > 0) {
      errors.push(...rowErrors);
    } else {
      items.push(item);
    }
  });

  return { items, errors, warnings };
}

/**
 * @param {{id: string, title: string, valdkond?: string, description?: string, ylevaatuse_hoiatus?: string, placeholder?: boolean}} meta
 * @param {any[]} items
 * @param {string} [generatedAt]
 */
export function buildPack(meta, items, generatedAt = new Date().toISOString()) {
  if (!meta.id || !meta.title) throw new Error('Paki kirjelduses (meta.json) peavad olema "id" ja "title".');
  /** @type {any} */
  const pack = {
    id: meta.id,
    title: meta.title,
    area: meta.valdkond || meta.title,
    description: meta.description ?? '',
    placeholder: meta.placeholder === true,
    reviewPending: items.some((i) => i.reviewPending === true),
    generatedAt,
    items
  };
  if (meta.ylevaatuse_hoiatus) pack.reviewNotice = meta.ylevaatuse_hoiatus;
  return pack;
}

/**
 * Kontrollib, et pakkide id-d ja küsimuste id-d oleksid üle kõigi pakkide unikaalsed.
 * Edenemine salvestatakse küsimuse id järgi, seega kaks sama id-ga küsimust läheksid segi.
 * @param {{id: string, items: {id: string}[]}[]} packs
 * @returns {string[]} vead
 */
export function checkPacks(packs) {
  const errors = [];
  const packIds = new Set();
  /** @type {Map<string, string>} */
  const itemOwner = new Map();
  for (const p of packs) {
    if (packIds.has(p.id)) errors.push(`Paki id "${p.id}" on kahel pakil.`);
    packIds.add(p.id);
    for (const item of p.items) {
      const owner = itemOwner.get(item.id);
      if (owner) errors.push(`Küsimuse id "${item.id}" on nii pakis "${owner}" kui ka "${p.id}".`);
      else itemOwner.set(item.id, p.id);
    }
  }
  return errors;
}
