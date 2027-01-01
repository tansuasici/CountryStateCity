#!/usr/bin/env node

// Applies the reviewed Türkiye district corrections in
// analysis/turkey_district_corrections.json to the canonical city rows, the
// district layer, the Wikidata verification report, the coordinate policy and
// the source patch list. Every change asserts the recorded "before" value (or
// the already-applied "after" value), so the script is safe to run again.

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { format, resolveConfig } from 'prettier';

const root = path.resolve(import.meta.dirname, '..');
const paths = {
  corrections: 'analysis/turkey_district_corrections.json',
  cities: 'data/city.json',
  layer: 'data/admin/districts/tr.json',
  qids: 'data/identity/wikidata-qid-verification.json',
  policy: 'data/geography/city-coordinate-policy.json',
  overrides: 'data/patches/overrides.json',
  migration: 'data/migrations/tr-city-to-district.json',
};

const [corrections, cities, layer, qids, policy, overrides, migration] = await Promise.all(
  Object.values(paths).map(readJson)
);

const cityById = new Map(cities.map((city) => [city.id, city]));
const districtById = new Map(layer.districts.map((district) => [district.id, district]));

for (const entry of corrections.names) {
  const city = required(cityById, entry.cityId, 'city');
  assert([entry.before, entry.after].includes(city.name), `Unexpected name for ${entry.cityId}`);
  city.name = entry.after;
  const district = districtById.get(entry.cityId);
  if (district) {
    assert(
      [entry.before, entry.after].includes(district.name),
      `Unexpected district name for ${entry.cityId}`
    );
    district.name = entry.after;
    district.aliases = [
      ...new Set([entry.before, ...district.aliases].filter((alias) => alias !== entry.after)),
    ];
  }
  for (const alias of migration.aliases) {
    if (alias.districtPublicId === `csc:district:${entry.cityId}`)
      alias.canonicalName = entry.after;
  }
  upsertPatch({
    entity: 'city',
    id: entry.cityId,
    operation: 'merge',
    changes: { name: entry.after },
    reason: entry.reason,
    sourceUrl: entry.sourceUrl,
    license: entry.license,
  });
}

for (const entry of corrections.coordinates) {
  const city = required(cityById, entry.cityId, 'city');
  assertCoordinate(city, entry);
  city.latitude = entry.after.latitude;
  city.longitude = entry.after.longitude;
  const district = required(districtById, entry.cityId, 'district');
  assertCoordinate(district, entry);
  district.latitude = entry.after.latitude;
  district.longitude = entry.after.longitude;
  district.coordinateStatus = 'corrected';
  district.coordinateSource = entry.source.id.startsWith('wikidata-')
    ? 'wikidata'
    : 'openstreetmap';
  district.coordinateValidation = entry.source.id.startsWith('wikidata-')
    ? `wikidata-p625:${entry.source.id.slice('wikidata-'.length)}:inside-district-boundary`
    : `admin-centre:${entry.source.id.replace('openstreetmap-node-', 'node/')}:inside-district-boundary`;
  upsertPolicyCorrection(entry);
  upsertPatch({
    entity: 'city',
    id: entry.cityId,
    operation: 'merge',
    changes: { latitude: entry.after.latitude, longitude: entry.after.longitude },
    reason: policyNote(entry),
    sourceUrl: entry.source.url,
    license: entry.source.license,
  });
}

for (const entry of corrections.wikidata) {
  const district = required(districtById, entry.districtId, 'district');
  assert(
    [entry.before, entry.after].includes(district.wikiDataId),
    `Unexpected district QID for ${entry.districtId}`
  );
  district.wikiDataId = entry.after;
}

const metadataByCityId = new Map(qids.metadata.map((entry) => [entry.cityId, entry]));
for (const entry of corrections.cityWikidataMetadata) {
  const city = required(cityById, entry.cityId, 'city');
  const district = required(districtById, entry.cityId, 'district');
  assert(district.wikiDataId === entry.qid, `District QID differs for ${entry.cityId}`);
  assert(city.wikiDataId, `City ${entry.cityId} has no published QID to replace`);
  const previous = required(metadataByCityId, entry.cityId, 'QID metadata');
  assert(previous.qid === city.wikiDataId, `Stale QID metadata for ${entry.cityId}`);
  if (city.wikiDataId !== entry.qid) {
    upsertPatch({
      entity: 'city',
      id: entry.cityId,
      operation: 'merge',
      changes: { wikiDataId: entry.qid },
      reason: `Replace ${city.wikiDataId} with the district item tagged on the matching OpenStreetMap relation`,
      sourceUrl: `https://www.wikidata.org/wiki/Special:EntityData/${entry.qid}.json`,
      license: 'CC0-1.0',
    });
  }
  city.wikiDataId = entry.qid;
  Object.assign(previous, entry);
}
const seenQids = new Map();
for (const city of cities) {
  if (!city.wikiDataId) continue;
  assert(!seenQids.has(city.wikiDataId), `Duplicate QID ${city.wikiDataId}`);
  seenQids.set(city.wikiDataId, city.id);
}
const layerQids = layer.districts.map((district) => district.wikiDataId).filter(Boolean);
assert(new Set(layerQids).size === layerQids.length, 'Duplicate QID in the district layer');
for (const level of ['high', 'medium', 'low']) {
  qids.counts[level] = qids.metadata.filter((entry) => entry.confidence === level).length;
}

for (const [field, status] of [
  ['coordinateSource', 'source'],
  ['coordinateCorroborated', 'corroborated'],
  ['coordinateCorrected', 'corrected'],
  ['coordinateReviewRequired', 'review-required'],
]) {
  layer.counts[field] = layer.districts.filter((item) => item.coordinateStatus === status).length;
}
const wikidataSource = layer.sources.find((source) => source.id === 'wikidata');
wikidataSource.role = 'district item identity and reviewed district-centre correction';
wikidataSource.reviewedAt = corrections.reviewedAt;
const osmSource = layer.sources.find((source) => source.id === 'openstreetmap');
osmSource.role = 'district boundaries, item identity check and reviewed admin-centre correction';

await Promise.all([
  writeJson(paths.cities, cities),
  writeJson(paths.layer, layer),
  writeJson(paths.qids, qids),
  writeJson(paths.policy, policy),
  writeJson(paths.overrides, overrides),
  writeJson(paths.migration, migration),
]);
console.log(
  `Türkiye: ${corrections.names.length} names, ${corrections.coordinates.length} centres, ` +
    `${corrections.wikidata.length} district QIDs, ${corrections.cityWikidataMetadata.length} city QIDs.`
);

function upsertPolicyCorrection(entry) {
  const record = {
    cityId: entry.cityId,
    name: cityById.get(entry.cityId).name,
    countryCode: 'TR',
    baselineScope: 'admin2-containment',
    reasonCode:
      entry.reasonCode === 'outside-own-district-boundary'
        ? 'coordinate-outside-own-district'
        : 'coordinate-far-from-district-centre',
    before: entry.before,
    after: entry.after,
    source: entry.source,
    note: policyNote(entry),
  };
  const index = policy.corrections.findIndex((item) => item.cityId === entry.cityId);
  if (index === -1) policy.corrections.push(record);
  else policy.corrections[index] = record;
}

function policyNote(entry) {
  const name = cityById.get(entry.cityId).name;
  return entry.reasonCode === 'outside-own-district-boundary'
    ? `The previous point for ${name} (${entry.stateName}) fell outside its own district boundary. The corrected point is inside the district polygon.`
    : `The previous point for ${name} (${entry.stateName}) was ${entry.evidence.validationCentreDistanceKm.before} km from the district centre. The corrected point is inside the district polygon.`;
}

function upsertPatch(patch) {
  const index = overrides.patches.findIndex(
    (item) =>
      item.entity === patch.entity &&
      item.id === patch.id &&
      Object.keys(item.changes).join() === Object.keys(patch.changes).join()
  );
  if (index === -1) overrides.patches.push(patch);
  else overrides.patches[index] = patch;
}

function assertCoordinate(row, entry) {
  const current = [Number(row.latitude), Number(row.longitude)];
  const matches = ({ latitude, longitude }) =>
    Math.abs(current[0] - Number(latitude)) < 0.000_000_1 &&
    Math.abs(current[1] - Number(longitude)) < 0.000_000_1;
  assert(
    matches(entry.before) || matches(entry.after),
    `Unexpected coordinate for ${entry.cityId}`
  );
}

function required(map, id, label) {
  const value = map.get(id);
  assert(value, `Missing ${label} ${id}`);
  return value;
}

async function readJson(relativePath) {
  return JSON.parse(await readFile(path.join(root, relativePath), 'utf8'));
}

async function writeJson(relativePath, value) {
  const text =
    relativePath === paths.policy
      ? await spliceCorrections(relativePath, value.corrections)
      : `${JSON.stringify(value, null, 2)}\n`;
  await writeFile(path.join(root, relativePath), text);
}

// The coordinate policy is hand-maintained in Prettier style; only its
// corrections array is rewritten so the rest of the file keeps its layout.
async function spliceCorrections(relativePath, corrections) {
  const original = await readFile(path.join(root, relativePath), 'utf8');
  const key = '"corrections": [';
  const start = original.indexOf(key) + key.length - 1;
  assert(start > key.length, 'Coordinate policy has no corrections array');
  let depth = 0;
  let inString = false;
  let end = -1;
  for (let index = start; index < original.length && end === -1; index += 1) {
    const character = original[index];
    if (inString) {
      if (character === '\\') index += 1;
      else if (character === '"') inString = false;
    } else if (character === '"') inString = true;
    else if (character === '[' || character === '{') depth += 1;
    else if (character === ']' || character === '}') {
      depth -= 1;
      if (depth === 0) end = index + 1;
    }
  }
  assert(end !== -1, 'Unterminated corrections array');
  const array = JSON.stringify(corrections, null, 2).replaceAll('\n', '\n  ');
  const filepath = path.join(root, relativePath);
  return format(`${original.slice(0, start)}${array}${original.slice(end)}`, {
    ...(await resolveConfig(filepath)),
    filepath,
  });
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
