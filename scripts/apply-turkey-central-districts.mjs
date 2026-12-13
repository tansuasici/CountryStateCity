#!/usr/bin/env node

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import {
  applyToBoundaryManifest,
  applyToDistrictLayer,
  applyToMigration,
} from './lib/turkey-central-districts.mjs';

const root = path.resolve(import.meta.dirname, '..');
const paths = {
  layer: 'data/admin/districts/tr.json',
  migration: 'data/migrations/tr-city-to-district.json',
  boundaries: 'data/sources/osm-tr-admin-boundaries-2026-08-06.json',
};
const read = async (file) => JSON.parse(await readFile(path.join(root, file), 'utf8'));

const [supplement, states, countries, layer, migration, boundaries] = await Promise.all([
  read('analysis/turkey_central_districts.json'),
  read('data/state.json'),
  read('data/country.json'),
  read(paths.layer),
  read(paths.migration),
  read(paths.boundaries),
]);
const country = countries.find((item) => item.iso2 === 'TR');

applyToDistrictLayer(layer, supplement, states, country);
applyToMigration(migration, supplement, states);
applyToBoundaryManifest(boundaries, supplement, states);

for (const [file, value] of [
  [paths.layer, layer],
  [paths.migration, migration],
  [paths.boundaries, boundaries],
]) {
  await writeFile(path.join(root, file), `${JSON.stringify(value, null, 2)}\n`);
}
console.log(
  `Türkiye: ${layer.counts.districts} districts, ${migration.counts.districtAliases} legacy aliases, ${migration.counts.remainingPlaces} remaining places.`
);
