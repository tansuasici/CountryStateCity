import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { decodeCities, encodeCities, type CityColumns, type CityRow } from '../city-columns';
import { buildCountries, buildStates, toCoordinate } from '../records';
import CountryStateCity from '../index';

const root = path.resolve(import.meta.dirname, '../../..');
const readJson = (file: string) => JSON.parse(readFileSync(path.join(root, file), 'utf8'));

const sample: CityRow[] = [
  { id: 5, name: 'A', stateId: 1, countryId: 9, latitude: 1.5, longitude: -2.25, wikiDataId: null },
  {
    id: 3,
    name: 'B',
    stateId: 1,
    countryId: 9,
    latitude: -0.0001,
    longitude: 180,
    wikiDataId: 'Q42',
  },
  { id: 8, name: 'C', stateId: 2, countryId: 7, latitude: 90, longitude: -180, wikiDataId: 'Q1' },
];

describe('city columns', () => {
  it('round-trips rows exactly and keeps their order', () => {
    expect(decodeCities(JSON.parse(JSON.stringify(encodeCities(sample))))).toEqual(sample);
    expect(decodeCities(encodeCities([]))).toEqual([]);
  });

  it('refuses rows it cannot store losslessly', () => {
    const row = sample[0];
    expect(() => encodeCities([{ ...row, name: 'a\nb' }])).toThrow(/line feed/);
    expect(() => encodeCities([{ ...row, wikiDataId: 'Q0' }])).toThrow(/Wikidata/);
    expect(() => encodeCities([{ ...row, latitude: 1.23456 }])).toThrow(/coordinate/);
    expect(() => encodeCities([{ ...row, stateId: 0 }])).toThrow(/stateId/);
    expect(() => encodeCities([{ ...row, id: 1.5 }])).toThrow(/id/);
  });

  it('refuses unknown formats and truncated columns', () => {
    const file = encodeCities(sample);
    expect(() => decodeCities({ ...file, formatVersion: 2 })).toThrow(/version/);
    expect(() => decodeCities({ ...file, format: 'other' } as unknown as CityColumns)).toThrow();
    expect(() =>
      decodeCities({ ...file, columns: { ...file.columns, wikiDataId: [0, 0] } })
    ).toThrow(/wikiDataId/);
  });

  it('decodes the published file to the canonical cities', () => {
    const decoded = decodeCities(readJson('data/cities.columnar.json'));
    const canonical = readJson('data/city.json') as Array<{ id: number; name: string }>;
    expect(decoded).toHaveLength(canonical.length);
    expect(decoded.map((city) => city.id)).toEqual(canonical.map((city) => city.id));
    expect(decoded.map((city) => city.name)).toEqual(canonical.map((city) => city.name));
  });
});

describe('numeric coordinates', () => {
  it('maps missing and malformed coordinates to null, never 0', () => {
    expect([null, undefined, '', '  ', 'abc'].map(toCoordinate)).toEqual([
      null,
      null,
      null,
      null,
      null,
    ]);
    expect(toCoordinate('0')).toBe(0);
    expect(toCoordinate('36.95629792')).toBe(36.95629792);
  });

  it('returns numbers or null for every country and state', () => {
    for (const record of [
      ...buildCountries(readJson('data/country.json')),
      ...buildStates(readJson('data/state.json')),
    ]) {
      for (const value of [record.latitude, record.longitude]) {
        expect(value === null || Number.isFinite(value)).toBe(true);
      }
    }
    const states = CountryStateCity.getAllStates() as Array<{ latitude: number | null }>;
    expect(states.filter((state) => state.latitude === null)).toHaveLength(49);
  });
});
