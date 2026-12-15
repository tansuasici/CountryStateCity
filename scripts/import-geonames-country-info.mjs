// Pins a downloaded GeoNames countryInfo.txt as data/sources/geonames-countryinfo-<date>.json.
// Usage: node scripts/import-geonames-country-info.mjs <countryInfo.txt> <snapshot-date YYYY-MM-DD>
// Download the file first from https://download.geonames.org/export/dump/countryInfo.txt; the
// snapshot date is the file's Last-Modified day. Then point GEONAMES_COUNTRY_SNAPSHOT at the new
// file and run npm run data:country-metadata.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { prettyJson } from './lib/data-artifacts.mjs';
import { parseGeonamesCountryInfo } from './lib/country-geonames.mjs';

const [inputPath, snapshotDate] = process.argv.slice(2);
if (!inputPath || !/^\d{4}-\d{2}-\d{2}$/.test(snapshotDate ?? '')) {
  throw new Error('Usage: import-geonames-country-info.mjs <countryInfo.txt> <YYYY-MM-DD>');
}
const root = path.resolve(import.meta.dirname, '..');
const bytes = await readFile(inputPath);
const countries = JSON.parse(await readFile(path.join(root, 'data/country.json'), 'utf8'));
const parsed = parseGeonamesCountryInfo(bytes.toString('utf8'));
const missing = countries.filter((country) => !parsed[country.iso2]).map((c) => c.iso2);
if (missing.length > 0) throw new Error(`GeoNames file lacks: ${missing.join(', ')}`);

const snapshot = {
  schemaVersion: 1,
  source: {
    id: `geonames-countryinfo-${snapshotDate}`,
    name: 'GeoNames countryInfo.txt',
    downloadUrl: 'https://download.geonames.org/export/dump/countryInfo.txt',
    snapshotDate,
    license: { id: 'CC-BY-4.0', url: 'https://creativecommons.org/licenses/by/4.0/' },
    attribution: 'GeoNames (https://www.geonames.org/)',
    bytes: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex'),
    notes: [
      'Only the countries in data/country.json are kept; AN and CS are dissolved codes.',
      'area is null when GeoNames gives 0 or nothing; population is the GeoNames figure without a reference year (0 means no permanent population).',
      'languages are GeoNames locale tags ordered by number of speakers; neighbours are ISO 3166-1 alpha-2 codes of countries sharing a land border.',
    ],
  },
  countries: Object.fromEntries(
    countries
      .map((country) => country.iso2)
      .sort()
      .map((code) => [code, parsed[code]])
  ),
};
const output = path.join(root, `data/sources/geonames-countryinfo-${snapshotDate}.json`);
await writeFile(output, prettyJson(snapshot));
console.log(`Pinned ${countries.length} GeoNames country rows in ${path.relative(root, output)}.`);
