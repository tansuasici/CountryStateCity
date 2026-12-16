// Country fields taken from a pinned GeoNames countryInfo.txt snapshot (CC BY 4.0).
// The snapshot is data/sources/geonames-countryinfo-<date>.json; import-geonames-country-info.mjs
// builds it from the downloaded text file. Only fields CountryStateCity does not curate itself are
// copied; names, capitals, currencies and codes stay with the country metadata policy.
export const GEONAMES_COUNTRY_SNAPSHOT = 'data/sources/geonames-countryinfo-2026-12-15.json';

export const GEONAMES_COUNTRY_FIELDS = [
  'geonameId',
  'continentCode',
  'area',
  'population',
  'postalCodeFormat',
  'postalCodeRegex',
  'languages',
  'neighbours',
];

export const CONTINENT_CODES = ['AF', 'AN', 'AS', 'EU', 'NA', 'OC', 'SA'];

const COLUMNS = [
  'iso2',
  'iso3',
  'isoNumeric',
  'fips',
  'name',
  'capital',
  'area',
  'population',
  'continent',
  'tld',
  'currencyCode',
  'currencyName',
  'phone',
  'postalCodeFormat',
  'postalCodeRegex',
  'languages',
  'geonameId',
  'neighbours',
  'equivalentFipsCode',
];

/** Parses countryInfo.txt into one row per ISO code, in the shape stored in country.json. */
export function parseGeonamesCountryInfo(text) {
  const rows = {};
  for (const line of text.split('\n')) {
    if (line.startsWith('#') || line.trim() === '') continue;
    const values = line.replace(/\r$/, '').split('\t');
    if (values.length < COLUMNS.length - 1) {
      throw new Error(`Unexpected GeoNames countryInfo row: ${line.slice(0, 60)}`);
    }
    const raw = Object.fromEntries(COLUMNS.map((column, index) => [column, values[index] ?? '']));
    rows[raw.iso2] = {
      iso3: raw.iso3,
      geonameId: Number(raw.geonameId),
      continentCode: raw.continent,
      area: positiveNumberOrNull(raw.area),
      population: raw.population.trim() === '' ? null : Number(raw.population),
      postalCodeFormat: raw.postalCodeFormat.trim() || null,
      postalCodeRegex: raw.postalCodeRegex.trim() || null,
      languages: splitList(raw.languages),
      neighbours: splitList(raw.neighbours),
    };
  }
  return rows;
}

export function applyGeonamesCountryFields(countries, snapshot) {
  const changes = [];
  for (const country of countries) {
    const row = snapshot.countries[country.iso2];
    if (!row) throw new Error(`GeoNames snapshot has no row for ${country.iso2}`);
    for (const field of GEONAMES_COUNTRY_FIELDS) {
      // Neighbours are stored sorted so consumers get a stable order (GeoNames lists them by
      // border length); languages keep the GeoNames most-spoken-first order.
      const value = field === 'neighbours' ? [...row.neighbours].sort() : row[field];
      if (JSON.stringify(country[field]) === JSON.stringify(value)) continue;
      changes.push({ id: country.id, field, before: country[field] ?? null, after: value });
      country[field] = value;
    }
  }
  return changes;
}

export function validateGeonamesCountryFields(countries, snapshot) {
  const clone = countries.map((country) => ({ ...country }));
  const changes = applyGeonamesCountryFields(clone, snapshot);
  if (changes.length > 0) {
    throw new Error(`GeoNames country field drift: ${JSON.stringify(changes.slice(0, 10))}`);
  }
  const codes = new Set(countries.map((country) => country.iso2));
  for (const country of countries) {
    const row = snapshot.countries[country.iso2];
    const where = `GeoNames country fields for ${country.iso2}`;
    if (row.iso3 !== country.iso3) throw new Error(`${where}: ISO3 ${row.iso3} != ${country.iso3}`);
    if (!Number.isInteger(country.geonameId) || country.geonameId <= 0) {
      throw new Error(`${where}: invalid geonameId`);
    }
    if (!CONTINENT_CODES.includes(country.continentCode)) {
      throw new Error(`${where}: invalid continentCode ${country.continentCode}`);
    }
    for (const field of ['area', 'population']) {
      const value = country[field];
      if (value !== null && !(Number.isFinite(value) && value >= 0)) {
        throw new Error(`${where}: invalid ${field}`);
      }
    }
    if ((country.postalCodeFormat === null) !== (country.postalCodeRegex === null)) {
      throw new Error(`${where}: postal code format and pattern must both be set or both be null`);
    }
    if (country.postalCodeRegex !== null) new RegExp(country.postalCodeRegex);
    if (country.neighbours.join() !== [...country.neighbours].sort().join()) {
      throw new Error(`${where}: neighbours must be sorted`);
    }
    for (const neighbour of country.neighbours) {
      if (!codes.has(neighbour)) throw new Error(`${where}: unknown neighbour ${neighbour}`);
      const back = countries.find((other) => other.iso2 === neighbour);
      if (!back.neighbours.includes(country.iso2)) {
        throw new Error(`${where}: ${neighbour} does not list ${country.iso2} back`);
      }
    }
  }
}

function positiveNumberOrNull(value) {
  const number = Number(value);
  return value.trim() === '' || !(number > 0) ? null : number;
}

function splitList(value) {
  return value
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
}
