#!/usr/bin/env node

// Adds the HDX COD-AB administrative P-codes to the Türkiye district layer.
// Provinces match on the two-digit province (plate) code; districts match on a
// normalized name inside their province, and central (Merkez) districts match
// on the province name, which is how COD-AB names them. Every district must
// match exactly one P-code and every P-code must be used once.

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const sourcePath = 'data/sources/hdx-cod-ab-tur-2026-12-18.json';
const layerPath = 'data/admin/districts/tr.json';
const [source, layer] = await Promise.all([readJson(sourcePath), readJson(layerPath)]);

const provincePcodes = new Set(source.provinces.map((province) => province.pcode));
const districtsByProvince = new Map();
for (const district of source.districts) {
  const rows = districtsByProvince.get(district.provincePcode) ?? [];
  rows.push(district);
  districtsByProvince.set(district.provincePcode, rows);
}

const used = new Set();
for (const district of layer.districts) {
  const provincePcode = `TUR.${district.stateCode.padStart(3, '0')}`;
  assert(provincePcodes.has(provincePcode), `No HDX province for ${district.stateCode}`);
  const names = new Set(
    (district.isCentralDistrict ? [district.stateName] : [district.name, ...district.aliases]).map(
      normalize
    )
  );
  const candidates = (districtsByProvince.get(provincePcode) ?? []).filter(
    (row) => names.has(normalize(row.nameTr ?? row.name)) || names.has(normalize(row.name))
  );
  assert(candidates.length === 1, `Expected one HDX district for ${district.publicId}`);
  const [match] = candidates;
  assert(!used.has(match.pcode), `HDX P-code reused: ${match.pcode}`);
  used.add(match.pcode);
  district.hdxPcode = match.pcode;
  district.hdxProvincePcode = provincePcode;
}
assert(used.size === source.districts.length, 'Some HDX districts are unmatched');

const sources = layer.sources.filter((item) => item.id !== 'hdx-cod-ab');
sources.push({
  id: 'hdx-cod-ab',
  role: 'administrative P-codes (hdxPcode, hdxProvincePcode)',
  snapshotDate: source.snapshotDate,
  license: source.source.license.id,
  attribution: source.source.attribution,
});
layer.sources = sources;
layer.counts.hdxPcodes = used.size;

await writeFile(path.join(root, layerPath), `${JSON.stringify(layer, null, 2)}\n`);
console.log(`Türkiye: ${used.size} districts carry HDX COD-AB P-codes.`);

function normalize(value) {
  return value
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .toLocaleLowerCase('en')
    .replaceAll('ı', 'i')
    .replace(/[\s-]/gu, '');
}

async function readJson(relativePath) {
  return JSON.parse(await readFile(path.join(root, relativePath), 'utf8'));
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
