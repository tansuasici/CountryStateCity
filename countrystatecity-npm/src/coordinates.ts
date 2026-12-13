// Coordinate conversion for country and state records. The data files keep coordinates as text;
// the package returns numbers, and null where a record has no coordinate. This module only has
// type imports, so the website can import it without resolving the package's `.js` specifiers.
import type { Country, State } from './types.js';

export type WithTextCoordinates<T> = Omit<T, 'latitude' | 'longitude'> & {
  latitude: string | number | null;
  longitude: string | number | null;
};

export function toCoordinate(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string' && value.trim() === '') return null;
  const coordinate = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(coordinate) ? coordinate : null;
}

export function withNumericCoordinates<T extends { latitude: unknown; longitude: unknown }>(
  record: WithTextCoordinates<T>
): T {
  return {
    ...record,
    latitude: toCoordinate(record.latitude),
    longitude: toCoordinate(record.longitude),
  } as unknown as T;
}

export function buildCountries(rows: unknown[]): Country[] {
  return (rows as WithTextCoordinates<Country>[]).map((row) =>
    withNumericCoordinates<Country>(row)
  );
}

export function buildStates(rows: unknown[]): State[] {
  return (rows as WithTextCoordinates<State>[]).map((row) => withNumericCoordinates<State>(row));
}
