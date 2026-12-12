#!/usr/bin/env node
// Teeb sisutabelist (CSV) äpi sisupaki (JSON).
//
// Kasutus:
//   node scripts/csv-to-json.mjs content/tccc.csv public/content/pakk.json
//   node scripts/csv-to-json.mjs --check content/tccc.csv     (ainult kontroll)
//
// Paki nimi ja kirjeldus tulevad CSV kõrval olevast failist <nimi>.meta.json.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { convertCsv, buildPack } from './lib/content.mjs';

const args = process.argv.slice(2);
const checkOnly = args[0] === '--check';
const [csvPath, outPath] = checkOnly ? args.slice(1) : args;

if (!csvPath || (!checkOnly && !outPath)) {
  console.error('Kasutus: node scripts/csv-to-json.mjs <sisend.csv> <väljund.json>');
  console.error('         node scripts/csv-to-json.mjs --check <sisend.csv>');
  process.exit(2);
}

const metaPath = csvPath.replace(/\.csv$/i, '.meta.json');
if (!existsSync(metaPath)) {
  console.error(`Puudub paki kirjeldus: ${metaPath}`);
  process.exit(1);
}
const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
const { items, errors, warnings } = convertCsv(readFileSync(csvPath, 'utf8'), {
  placeholderPack: meta.placeholder === true
});

for (const w of warnings) console.warn(`HOIATUS  ${w}`);
for (const e of errors) console.error(`VIGA     ${e}`);

if (errors.length > 0) {
  console.error(`\n${errors.length} viga. Paki faili ei tehtud. Paranda tabel ja proovi uuesti.`);
  process.exit(1);
}

if (checkOnly) {
  console.log(`OK: ${items.length} küsimust, ${warnings.length} hoiatust.`);
  process.exit(0);
}

const pack = buildPack(meta, items);
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(pack, null, 2) + '\n', 'utf8');
console.log(`OK: ${items.length} küsimust -> ${outPath}${meta.placeholder ? ' (PLACEHOLDER-pakk)' : ''}`);
