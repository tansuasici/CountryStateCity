// Lightweight entry: `@tansuasici/country-state-city/countries-lite`.
// The country rows are inlined into the built module at build time, so importing it needs no JSON
// import attributes and never loads states, cities or the output formatters.
import rows from '../../data/countries-lite.json';
import type { CountryTranslationLocale } from './types.js';

export interface CountryLite {
  /** ISO 3166-1 alpha-2 code, upper case. */
  iso2: string;
  /** ISO 3166-1 alpha-3 code, upper case. */
  iso3: string;
  /** English name, as in the full package. */
  name: string;
  /** ISO2 codes of countries sharing a land border, upper case and sorted; `[]` when none. */
  neighbours: readonly string[];
  /** Country name per locale; `null` where no translation is available. */
  translations: Readonly<Record<CountryTranslationLocale, string | null>>;
}

/**
 * Short source line for the data in this entry; the full notice is in the package's
 * DATA_LICENSE.md. Names and translations are ODbL 1.0, land neighbours are CC BY 4.0.
 */
export const COUNTRIES_LITE_ATTRIBUTION =
  'Country names and translations: Countries States Cities Database (ODbL 1.0). Land neighbours: GeoNames (CC BY 4.0). Via @tansuasici/country-state-city.';

/** All 250 countries, sorted by ISO2 code. */
export const countries: readonly CountryLite[] = rows as CountryLite[];

const byCode = new Map<string, CountryLite>();
for (const country of countries) {
  byCode.set(country.iso2, country);
  byCode.set(country.iso3, country);
}

/** Looks a country up by ISO2 or ISO3 code (any case). */
export function getCountry(code: string): CountryLite | undefined {
  return byCode.get(code.trim().toUpperCase());
}

/** ISO2 codes of the land neighbours, sorted; `[]` for islands and unknown codes. */
export function neighboursOf(code: string): string[] {
  return [...(getCountry(code)?.neighbours ?? [])];
}

/** The land neighbours as country rows, sorted by ISO2 code. */
export function getNeighbouringCountries(code: string): CountryLite[] {
  return neighboursOf(code).map((neighbour) => byCode.get(neighbour)!);
}

/** True when the two countries share a land border. */
export function areNeighbours(a: string, b: string): boolean {
  const other = getCountry(b);
  return other !== undefined && neighboursOf(a).includes(other.iso2);
}
