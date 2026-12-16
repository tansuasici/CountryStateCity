import { beforeEach, describe, expect, it, vi } from 'vitest';

type Entry = typeof import('../index');

// Each test gets a fresh class so cached city data from another test cannot hide a load.
async function freshEntry(
  path: '../index' | '../index.browser'
): Promise<Entry['CountryStateCity']> {
  vi.resetModules();
  return ((await import(path)) as Entry).CountryStateCity;
}

// Each test decodes the city file and builds its indexes from scratch, which takes several seconds
// on the CI runner; the default 5 s limit made these tests flaky there.
const CITY_LOAD_TIMEOUT_MS = 60_000;

const loadState = (api: unknown) =>
  api as { cities: unknown[] | null; citiesPromise: Promise<unknown> | null };

describe.each(['../index', '../index.browser'] as const)('lazy city loading (%s)', (path) => {
  let api: Entry['CountryStateCity'];
  beforeEach(async () => {
    api = await freshEntry(path);
  }, CITY_LOAD_TIMEOUT_MS);

  it(
    'answers country, state, district and stats calls without loading cities',
    async () => {
      expect(api.getAllCountries()).toHaveLength(250);
      expect(api.getStatesByCountryId(225)).not.toHaveLength(0);
      expect(api.getAllDistricts()).toHaveLength(973);
      expect(api.getStats()).toEqual({
        countries: 250,
        states: 4963,
        cities: 147737,
        districts: 973,
      });
      await api.searchLocations('İstanbul', { entityTypes: ['state'] });
      await api.nearestCenters({ latitude: 41, longitude: 29 }, { entityTypes: ['country'] });
      for (const type of ['countries', 'states', 'districts'] as const) {
        expect((await api.exportData(type, 'json')).length).toBeGreaterThan(0);
      }
      expect((await api.getAdministrativeAreas()).length).toBeGreaterThan(0);
      expect(loadState(api).citiesPromise).toBeNull();
    },
    CITY_LOAD_TIMEOUT_MS
  );

  it(
    'loads the city file once for concurrent callers',
    async () => {
      const [byId, byState] = await Promise.all([
        api.getCityById(107863),
        api.getCitiesByStateId(2170),
      ]);
      expect(byId?.name).toBe('Kadıköy');
      expect((byState as unknown[]).length).toBeGreaterThan(0);
      const first = loadState(api).cities;
      await api.getAllCities();
      expect(loadState(api).cities).toBe(first);
      expect(api.getStats().cities).toBe(first?.length);
    },
    CITY_LOAD_TIMEOUT_MS
  );

  it(
    'loads cities before city-aware search and nearest-centre queries',
    async () => {
      const [match] = await api.searchLocations('Kadıköy', { entityTypes: ['city'] });
      expect(match).toBeDefined();
      const nearest = await api.nearestCenters(
        { latitude: 40.99, longitude: 29.03 },
        { entityTypes: ['city'], limitPerType: 1 }
      );
      expect(nearest.results[0]).toBeDefined();
    },
    CITY_LOAD_TIMEOUT_MS
  );
});
