# @tansuasici/country-state-city

[![npm version](https://img.shields.io/npm/v/@tansuasici/country-state-city)](https://www.npmjs.com/package/@tansuasici/country-state-city)
[![npm downloads](https://img.shields.io/npm/dm/@tansuasici/country-state-city)](https://www.npmjs.com/package/@tansuasici/country-state-city)
[![Code: MIT](https://img.shields.io/badge/Code-MIT-green.svg)](https://github.com/tansuasici/CountryStateCity/blob/main/LICENSE)
[![Data: ODbL 1.0](https://img.shields.io/badge/Data-ODbL--1.0-blue.svg)](https://github.com/tansuasici/CountryStateCity/blob/main/DATA_LICENSE.md)

Versioned world location data for Node.js and browsers, with TypeScript types, multiple export formats, ranked search, nearest-centre lookup, timezone helpers, Türkiye districts, optional boundaries, and an MCP server.

## Dataset

| Layer                     | Records | Notes                                                              |
| ------------------------- | ------: | ------------------------------------------------------------------ |
| Countries and territories |     250 | ISO metadata, translations, timezones, currencies                  |
| Administrative areas      |   4,963 | Explicit level, type, lifecycle, parent, and coordinate provenance |
| Populated places          | 147,737 | Compact distribution with lazy full-object reconstruction          |
| Türkiye districts         |     973 | Province parents, aliases, stable IDs, coordinate review status    |

The package publishes machine-readable provenance, coverage, quality, normalization, identity, and migration contracts alongside the data.

## Installation

```bash
npm install @tansuasici/country-state-city
```

```bash
pnpm add @tansuasici/country-state-city
```

```bash
yarn add @tansuasici/country-state-city
```

```bash
bun add @tansuasici/country-state-city
```

## Quick start

```typescript
import { CountryStateCity, toPublicId } from '@tansuasici/country-state-city';

const turkey = CountryStateCity.getCountryByIso2('TR');
const provinces = CountryStateCity.getStatesByCountryId(225);
const istanbulPlaces = await CountryStateCity.getCitiesByStateId(2170);
const districts = CountryStateCity.getDistrictsByStateId(2170);

const stableCountryId = turkey ? toPublicId('country', turkey.id) : null;
```

All collection methods return objects by default and can serialize directly to JSON, CSV, XML, or YAML:

```typescript
const csv = CountryStateCity.getAllCountries('csv');
const xml = CountryStateCity.getStatesByCountryCode('TR', 'xml');
const yaml = CountryStateCity.getDistrictsByStateId(2170, 'yaml');
```

## Entry points

The default export resolves to the appropriate Node.js or browser build. Explicit entry points are also available:

```typescript
// Browser/client code
import { CountryStateCity } from '@tansuasici/country-state-city/browser';

// Node.js/server code
import { CountryStateCity } from '@tansuasici/country-state-city/node';

// CommonJS
const { CountryStateCity } = require('@tansuasici/country-state-city');
```

The package has no runtime dependencies (4.2): the YAML and XML formatters are bundled, so the browser entry is about 81 kB before its separately cached data assets. The package is about 2.4 MB packed and 11.7 MB unpacked. City data is reconstructed lazily from one compact asset rather than duplicated inside every runtime bundle.

## Core API

### Countries

```typescript
CountryStateCity.getAllCountries(format?, options?);
CountryStateCity.getCountryById(id);
CountryStateCity.getCountryByIso2(iso2);
CountryStateCity.getCountryByIso3(iso3);
CountryStateCity.searchCountries(query);
CountryStateCity.getNeighbouringCountries(code); // land neighbours (4.1)
CountryStateCity.getCountriesByRegion(region);
CountryStateCity.getCountriesBySubregion(subregion);
CountryStateCity.getCountryTranslation(countryCode, locale);
CountryStateCity.getCountryTranslations(locale);
```

### Lightweight countries entry (4.2)

Country codes, names, translations and land neighbours without states, cities or formatters:
one self-contained ES module (about 85 kB) with types, no JSON import attributes needed.

```typescript
import {
  countries, // 250 rows: { iso2, iso3, name, neighbours, translations }, sorted by iso2
  getCountry, // ISO2 or ISO3, any case
  neighboursOf, // sorted ISO2 codes, [] for islands and unknown codes
  getNeighbouringCountries,
  areNeighbours,
  COUNTRIES_LITE_ATTRIBUTION,
} from '@tansuasici/country-state-city/countries-lite';

neighboursOf('TR'); // ['AM', 'AZ', 'BG', 'GE', 'GR', 'IQ', 'IR', 'SY']
getCountry('TUR')?.translations.tr; // 'Türkiye'
```

### States and cities

```typescript
CountryStateCity.getAllStates(format?, options?);
CountryStateCity.getStateById(id);
CountryStateCity.getStatesByCountryId(countryId, format?, options?);
CountryStateCity.getStatesByCountryCode(countryCode, format?, options?);
CountryStateCity.searchStates(query, countryId?);

await CountryStateCity.getAllCities(format?, options?);
await CountryStateCity.getCityById(id);
await CountryStateCity.getCitiesByStateId(stateId, format?, options?);
await CountryStateCity.getCitiesByCountryId(countryId, format?, options?);
await CountryStateCity.searchCities(query, stateId?, countryId?);
```

City methods (`getAllCities`, `getCityById`, `getCitiesBy*`, `searchCities`, `getAdministrativeAreas`, `getSettlements`, `searchLocations`, `nearestCenters*`, `exportData`) are async since 4.0. The city file loads once, on the first such call, so country- and state-only code never downloads it.

The legacy state/city collections retain imported rows for compatibility. Use the canonical methods when comparable administrative and settlement layers are required:

```typescript
const admin1 = await CountryStateCity.getAdministrativeAreas({
  countryCode: 'TR',
  level: 1,
  lifecycleStatus: 'current',
});

const settlements = await CountryStateCity.getSettlements({
  countryCode: 'TR',
  lifecycleStatus: 'current',
});
```

### Türkiye districts

The explicit district layer currently covers Türkiye:

```typescript
CountryStateCity.getAllDistricts(format?, options?);
CountryStateCity.getDistrictById(id);
CountryStateCity.getDistrictByPublicId(publicId);
CountryStateCity.getDistrictsByStateId(stateId, format?, options?);
CountryStateCity.getDistrictsByCountryCode(countryCode);
CountryStateCity.searchDistricts(query, stateId?);
```

The 51 non-metropolitan provinces each include their central district, named `Merkez`, with `isCentralDistrict: true` and the province name as an alias (`Aksaray`, `Aksaray Merkez`). Use `stateName` when you show these rows outside their province.

CountryStateCity does not invent official codes that its validation source does not publish. `officialDistrictCode` is therefore `null`, with an explicit status field explaining why.

## Ranked location search

`searchLocations()` searches countries, states, cities, and districts together. Results include a stable canonical ID, score, match reason, and matched alias metadata.

```typescript
const matches = await CountryStateCity.searchLocations('İstanbull', {
  countryCode: 'TR',
  entityTypes: ['state', 'city', 'district'],
  typoTolerance: true,
  limit: 10,
});
```

## Spatial lookup

Nearest-centre lookup uses lazy 3D spatial indexes, handles the antimeridian, and returns distance, confidence, and the immutable data version:

```typescript
const nearest = await CountryStateCity.nearestCenters(
  { latitude: 40.9811, longitude: 29.0651 },
  {
    countryCode: 'TR',
    entityTypes: ['state', 'city', 'district'],
    limitPerType: 2,
    maxDistanceKm: 100,
  }
);

const batch = await CountryStateCity.nearestCentersBatch([
  { latitude: 40.9811, longitude: 29.0651 },
  { latitude: 39.9334, longitude: 32.8597 },
]);
```

A centre match is not proof of administrative containment. For that, import compatible GeoJSON and use `PolygonLookupIndex` or `locatePointInPolygons()`. Versioned polygon coverage currently includes Türkiye admin-1/admin-2 only.

```typescript
import { PolygonLookupIndex } from '@tansuasici/country-state-city';

const index = new PolygonLookupIndex(featureCollection);
const result = index.locate({ latitude: 40.9811, longitude: 29.0651 });
```

## Timezones

Stored offsets age as daylight-saving rules change. Observe an IANA timezone at the instant you need instead:

```typescript
const zones = CountryStateCity.getAllTimezones();
const observation = CountryStateCity.getTimezoneOffset('Europe/Istanbul', '2026-08-09T12:00:00Z');
```

## Direct data imports

Use public package exports instead of repository-relative paths:

```typescript
import countries from '@tansuasici/country-state-city/data/countries.json' with { type: 'json' };
import states from '@tansuasici/country-state-city/data/states.json' with { type: 'json' };
import { decodeCities } from '@tansuasici/country-state-city';
import cityColumns from '@tansuasici/country-state-city/data/cities.columnar.json' with { type: 'json' };
import turkeyDistricts from '@tansuasici/country-state-city/data/districts/tr.json' with { type: 'json' };
```

The city file stores each field as one column. Decode it with `decodeCities(cityColumns)`, which returns rows of `id`, `name`, `stateId`, `countryId`, `latitude`, `longitude` (numbers) and `wikiDataId` (`null` when missing). Use the class API when full `City` objects are preferred.

Policies, quality reports, provenance, and ID migrations are not in the package since 4.0. The website publishes each release's copy under `https://countrystatecity.tansuasici.com/data/reference/<version>/`, using the same paths the old package exports had (for example `quality-report.json` or `migrations/city-id-migrations.json`).

Boundary geometry is opt-in and served by the website: a versioned manifest lists the Türkiye overview, regional, and detailed profiles plus admin-1/admin-2 GeoJSON downloads.

```typescript
// Optional Türkiye boundary overview — served by the website, not shipped in the package
const site = 'https://countrystatecity.tansuasici.com';
const manifest = await (await fetch(`${site}/data/boundaries/manifest.json`)).json();
const turkeyOverview = await (
  await fetch(new URL(manifest.countries.TR.profiles.overview.url, site))
).json();
```

## Stable IDs and migrations

Persist namespaced public IDs instead of assuming that upstream numeric IDs never change:

```typescript
import { parsePublicId, toPublicId } from '@tansuasici/country-state-city';

const publicId = toPublicId('city', 107863); // csc:city:107863
const parsed = parsePublicId(publicId);
```

Version-pair redirects and successors are published by the website under `https://countrystatecity.tansuasici.com/data/reference/<version>/migrations/`.

## MCP server

Since 4.0 the stdio MCP server is its own package, [`@tansuasici/country-state-city-mcp`](https://www.npmjs.com/package/@tansuasici/country-state-city-mcp). It installs this package and reads the same data:

```json
{
  "mcpServers": {
    "country-state-city": {
      "command": "npx",
      "args": ["-y", "@tansuasici/country-state-city-mcp"]
    }
  }
}
```

## Migrating to v4

The data is the same as 3.2.0; the package changed how it delivers it. 3.x gets no further fixes.

- Methods that read cities return a `Promise` in both entries: add `await`.
- `latitude` and `longitude` are numbers (`null` for a missing country or state coordinate).
- `data/cities.optimized.json` is replaced by `data/cities.columnar.json`; read it with `decodeCities`.
- Policy, report, migration, and boundary exports were removed; fetch them from `https://countrystatecity.tansuasici.com/data/reference/<version>/` and `/data/boundaries/`.
- The MCP server is the separate `@tansuasici/country-state-city-mcp` package.

Full guide: https://countrystatecity.tansuasici.com/docs/migration-v3-v4

## Migrating to v3

- `data/cities.json` was removed. Use the class API or `data/cities.columnar.json` (v4; v3 shipped `data/cities.optimized.json`).
- Country and state coordinates can be `null` when a trustworthy value is unavailable.
- Country translations use typed locale keys and can contain `null` values.
- State and city records include explicit entity, administrative level, parent, lifecycle, validity, confidence, and source fields.
- Nearest-centre lookup and polygon containment are separate APIs by design.

Review nullable fields when upgrading TypeScript consumers. Prefer the immutable `csc:*` IDs for persisted references.

## Hosted API and documentation

- [Website and map](https://countrystatecity.tansuasici.com)
- [Hosted REST and GraphQL API](https://countrystatecity.tansuasici.com/docs/hosted-api)
- [Interactive API playground](https://countrystatecity.tansuasici.com/docs/api-playground)
- [GitHub repository](https://github.com/tansuasici/CountryStateCity)
- [npm package](https://www.npmjs.com/package/@tansuasici/country-state-city)

## License and attribution

- Package source: [MIT](https://github.com/tansuasici/CountryStateCity/blob/main/LICENSE)
- Country, state, and city database: [ODbL 1.0](https://github.com/tansuasici/CountryStateCity/blob/main/DATA_LICENSE.md)

The core data is derived from the [Countries States Cities Database](https://github.com/dr5hn/countries-states-cities-database). Attribution is required. Machine-readable source, verification, and transformation details are published in `data/provenance.json`.
