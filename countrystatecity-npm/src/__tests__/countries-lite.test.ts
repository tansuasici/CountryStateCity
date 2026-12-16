import { describe, expect, it } from 'vitest';
import {
  COUNTRIES_LITE_ATTRIBUTION,
  areNeighbours,
  countries,
  getCountry,
  getNeighbouringCountries,
  neighboursOf,
} from '../countries-lite';
import { CountryStateCity } from '../index.browser';

describe('countries-lite entry', () => {
  it('has one row per country with only the lightweight fields, sorted by ISO2', () => {
    expect(countries).toHaveLength(250);
    expect(countries.map((c) => c.iso2)).toEqual(countries.map((c) => c.iso2).sort());
    for (const country of countries) {
      expect(Object.keys(country)).toEqual(['iso2', 'iso3', 'name', 'neighbours', 'translations']);
    }
  });

  it('matches the full package for every country', () => {
    for (const country of countries) {
      const full = CountryStateCity.getCountryByIso2(country.iso2)!;
      expect(country).toEqual({
        iso2: full.iso2,
        iso3: full.iso3,
        name: full.name,
        neighbours: full.neighbours,
        translations: full.translations,
      });
    }
  });

  it('keeps neighbour codes upper-case, sorted, existing and symmetric', () => {
    const codes = new Set(countries.map((c) => c.iso2));
    for (const country of countries) {
      expect(Array.isArray(country.neighbours)).toBe(true);
      expect([...country.neighbours]).toEqual([...country.neighbours].sort());
      for (const neighbour of country.neighbours) {
        expect(neighbour).toMatch(/^[A-Z]{2}$/);
        expect(codes.has(neighbour)).toBe(true);
        expect(getCountry(neighbour)!.neighbours).toContain(country.iso2);
      }
    }
  });

  it('looks countries up by ISO2 or ISO3 in any case', () => {
    expect(getCountry('tr')?.translations.tr).toBe('Türkiye');
    expect(getCountry('TUR')?.iso2).toBe('TR');
    expect(getCountry(' de ')?.name).toBe('Germany');
    expect(getCountry('ZZ')).toBeUndefined();
  });

  it('returns neighbours as codes or rows', () => {
    expect(neighboursOf('TR')).toEqual(['AM', 'AZ', 'BG', 'GE', 'GR', 'IQ', 'IR', 'SY']);
    expect(neighboursOf('IS')).toEqual([]);
    expect(neighboursOf('ZZ')).toEqual([]);
    expect(getNeighbouringCountries('tur').map((c) => c.iso2)).toEqual(neighboursOf('TR'));
    expect(areNeighbours('TR', 'grc')).toBe(true);
    expect(areNeighbours('TR', 'DE')).toBe(false);
    expect(areNeighbours('TR', 'ZZ')).toBe(false);
  });

  it('returns copies, so callers cannot change the shared data', () => {
    neighboursOf('TR').push('XX');
    expect(neighboursOf('TR')).not.toContain('XX');
  });

  it('exports a source line naming both licences', () => {
    expect(COUNTRIES_LITE_ATTRIBUTION).toContain('GeoNames (CC BY 4.0)');
    expect(COUNTRIES_LITE_ATTRIBUTION).toContain('Countries States Cities Database (ODbL 1.0)');
  });
});
