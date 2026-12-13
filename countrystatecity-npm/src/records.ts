// Turns the published data files into the records both package entries return. The data files keep
// coordinates as text; the API returns numbers, and null where a record has no coordinate.
import type { City, Country, District, State } from './types.js';
import { decodeCities, type CityColumns } from './city-columns.js';
import { deriveCityEntityClassification } from './entity-levels.js';
import { withNumericCoordinates, type WithTextCoordinates } from './coordinates.js';

export { buildCountries, buildStates, toCoordinate } from './coordinates.js';

export function buildDistricts(rows: unknown[]): District[] {
  return (rows as WithTextCoordinates<District>[]).map((row) => {
    const district = withNumericCoordinates<District>(row);
    if (district.latitude === null || district.longitude === null) {
      throw new Error(`District ${district.publicId} has no coordinate`);
    }
    return district;
  });
}

/** The single place where city records are built, for both entries. */
export function buildCities(columns: unknown, states: State[], countries: Country[]): City[] {
  const statesById = new Map(states.map((state) => [state.id, state]));
  const countriesById = new Map(countries.map((country) => [country.id, country]));
  return decodeCities(columns as CityColumns).map((row) => {
    const state = statesById.get(row.stateId);
    const country = countriesById.get(row.countryId);
    const city = {
      id: row.id,
      name: row.name,
      stateId: row.stateId,
      stateCode: state?.stateCode ?? '',
      stateName: state?.name ?? '',
      countryId: row.countryId,
      countryCode: country?.iso2 ?? '',
      countryName: country?.name ?? '',
      latitude: row.latitude,
      longitude: row.longitude,
      wikiDataId: row.wikiDataId ?? '',
    } as City;
    return Object.assign(city, deriveCityEntityClassification(city, state));
  });
}

export const NEAREST_DEFAULT_TYPES = ['country', 'state', 'city'] as const;
export const SEARCH_DEFAULT_TYPES = ['country', 'state', 'city', 'district'] as const;

/** Whether a query over these entity types reads city records. */
export function needsCities(
  entityTypes: readonly string[] | undefined,
  defaults: readonly string[]
): boolean {
  return (entityTypes ?? defaults).includes('city');
}

export interface DatasetCounts {
  countries: number;
  states: number;
  cities: number;
  districts: number;
}
