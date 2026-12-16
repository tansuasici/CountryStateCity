import { describe, expect, it } from 'vitest';
import { CountryStateCity as NodeApi } from '../index';
import { CountryStateCity as BrowserApi } from '../index.browser';

describe.each([
  ['node', NodeApi],
  ['browser', BrowserApi],
] as const)('GeoNames country fields (%s entry)', (_entry, api) => {
  it('adds the GeoNames fields to every country', () => {
    const countries = api.getAllCountries();
    expect(countries).toHaveLength(250);
    for (const country of countries) {
      expect(Number.isInteger(country.geonameId)).toBe(true);
      expect(['AF', 'AN', 'AS', 'EU', 'NA', 'OC', 'SA']).toContain(country.continentCode);
      expect(Array.isArray(country.languages)).toBe(true);
      expect(Array.isArray(country.neighbours)).toBe(true);
    }
    expect(api.getCountryByIso2('TR')).toMatchObject({
      geonameId: 298795,
      continentCode: 'AS',
      area: 780580,
      postalCodeFormat: '#####',
      postalCodeRegex: '^(\\d{5})$',
    });
    expect(api.getCountryByIso2('TR')?.languages[0]).toBe('tr-TR');
  });

  it('keeps postal code patterns usable as regular expressions', () => {
    const turkey = api.getCountryByIso2('TR')!;
    expect(new RegExp(turkey.postalCodeRegex!).test('34710')).toBe(true);
    expect(new RegExp(turkey.postalCodeRegex!).test('3471')).toBe(false);
    expect(api.getCountryByIso2('AQ')).toMatchObject({
      postalCodeFormat: null,
      postalCodeRegex: null,
      population: 0,
    });
  });

  it('returns land neighbours by ISO2 or ISO3 code', () => {
    const neighbours = api.getNeighbouringCountries('TR').map((country) => country.iso2);
    expect(neighbours.sort()).toEqual(['AM', 'AZ', 'BG', 'GE', 'GR', 'IQ', 'IR', 'SY']);
    expect(api.getNeighbouringCountries('tur')).toHaveLength(8);
    expect(api.getNeighbouringCountries('IS')).toEqual([]);
    expect(api.getNeighbouringCountries('ZZ')).toEqual([]);
    for (const country of api.getAllCountries()) {
      for (const neighbour of api.getNeighbouringCountries(country.iso2)) {
        expect(neighbour.neighbours).toContain(country.iso2);
      }
    }
  });
});
