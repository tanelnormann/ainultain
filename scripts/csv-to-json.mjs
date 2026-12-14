#!/usr/bin/env node
// Teeb sisutabelitest (CSV) äpi sisufaili (JSON).
//
// Kasutus:
//   node scripts/csv-to-json.mjs content public/content/pakid.json   (kõik pakid kaustast)
//   node scripts/csv-to-json.mjs --check content                     (ainult kontroll)
//   node scripts/csv-to-json.mjs --check content/tccc.csv            (üks pakk, ainult kontroll)
//
// Iga pakk on kaks faili: <nimi>.csv (küsimused) ja <nimi>.meta.json (nimi, valdkond, kirjeldus).
// Uue teema lisamiseks pane kausta content uus CSV koos meta-failiga. Äpp näitab avalehel
// valikus iga paki "valdkond" väärtust.

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { convertCsv, buildPack, checkPacks } from './lib/content.mjs';

const args = process.argv.slice(2);
const checkOnly = args[0] === '--check';
const [input, outPath] = checkOnly ? args.slice(1) : args;

if (!input || (!checkOnly && !outPath)) {
  console.error('Kasutus: node scripts/csv-to-json.mjs <kaust või fail.csv> <väljund.json>');
  console.error('         node scripts/csv-to-json.mjs --check <kaust või fail.csv>');
  process.exit(2);
}

const csvFiles = statSync(input).isDirectory()
  ? readdirSync(input)
      .filter((f) => f.toLowerCase().endsWith('.csv'))
      .sort()
      .map((f) => join(input, f))
  : [input];

if (csvFiles.length === 0) {
  console.error(`Kaustas ${input} pole ühtegi CSV-faili.`);
  process.exit(1);
}

let errorCount = 0;
const packs = [];
for (const csvPath of csvFiles) {
  const metaPath = csvPath.replace(/\.csv$/i, '.meta.json');
  if (!existsSync(metaPath)) {
    console.error(`VIGA     Puudub paki kirjeldus: ${metaPath}`);
    errorCount++;
    continue;
  }
  const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
  const { items, errors, warnings } = convertCsv(readFileSync(csvPath, 'utf8'), {
    placeholderPack: meta.placeholder === true
  });
  for (const w of warnings) console.warn(`HOIATUS  ${csvPath}: ${w}`);
  for (const e of errors) console.error(`VIGA     ${csvPath}: ${e}`);
  errorCount += errors.length;
  if (errors.length === 0) {
    packs.push(buildPack(meta, items));
    console.log(`OK: ${csvPath}: ${items.length} küsimust, ${warnings.length} hoiatust.`);
  }
}

// Avalehel on valdkonnad tähestiku järjekorras (Meditsiin, Side, ...).
packs.sort((a, b) => a.area.localeCompare(b.area, 'et') || a.title.localeCompare(b.title, 'et'));
const crossErrors = checkPacks(packs);
for (const e of crossErrors) console.error(`VIGA     ${e}`);
errorCount += crossErrors.length;

if (errorCount > 0) {
  console.error(`\n${errorCount} viga. Sisufaili ei tehtud. Paranda tabel ja proovi uuesti.`);
  process.exit(1);
}

if (checkOnly) process.exit(0);

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify({ generatedAt: new Date().toISOString(), packs }, null, 2) + '\n', 'utf8');
console.log(`OK: ${packs.length} pakki -> ${outPath}`);
