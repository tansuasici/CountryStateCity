// Column-oriented city file shared by the data scripts, both package entries and the hosted API.
// Node runs this file directly through type stripping, so it may only use erasable TypeScript and
// must not import anything.

export const CITY_COLUMNS_FORMAT = 'csc-city-columns';
export const CITY_COLUMNS_FORMAT_VERSION = 1;
export const CITY_COORDINATE_SCALE = 10_000;

export interface CityRow {
  id: number;
  name: string;
  stateId: number;
  countryId: number;
  latitude: number;
  longitude: number;
  wikiDataId: string | null;
}

export interface CityColumns {
  format: typeof CITY_COLUMNS_FORMAT;
  formatVersion: number;
  count: number;
  coordinateScale: number;
  encoding: Record<keyof CityColumns['columns'], string>;
  columns: {
    /** Differences between consecutive ids. */
    id: number[];
    /** Names joined with a line feed. */
    name: string;
    /** Run-length pairs: value, number of consecutive rows. */
    stateId: number[];
    /** Run-length pairs: value, number of consecutive rows. */
    countryId: number[];
    /** Differences between consecutive latitudes multiplied by coordinateScale. */
    latitude: number[];
    /** Differences between consecutive longitudes multiplied by coordinateScale. */
    longitude: number[];
    /** Numeric part of the Wikidata QID, 0 when there is none. */
    wikiDataId: number[];
  };
}

const ENCODING: CityColumns['encoding'] = {
  id: 'delta',
  name: 'joined-with-line-feed',
  stateId: 'run-length-pairs',
  countryId: 'run-length-pairs',
  latitude: 'scaled-integer-delta',
  longitude: 'scaled-integer-delta',
  wikiDataId: 'qid-number-or-0',
};

export function encodeCities(rows: CityRow[]): CityColumns {
  const names: string[] = [];
  const latitudes: number[] = [];
  const longitudes: number[] = [];
  const wikiDataIds: number[] = [];
  for (const row of rows) {
    for (const field of ['id', 'stateId', 'countryId'] as const) {
      if (!Number.isSafeInteger(row[field]) || row[field] <= 0) {
        throw new Error(`City ${row.id} has an invalid ${field}: ${row[field]}`);
      }
    }
    if (row.name.includes('\n')) throw new Error(`City name contains a line feed: ${row.id}`);
    names.push(row.name);
    latitudes.push(scaleCoordinate(row.latitude, row.id));
    longitudes.push(scaleCoordinate(row.longitude, row.id));
    if (row.wikiDataId === null) {
      wikiDataIds.push(0);
    } else if (/^Q[1-9]\d*$/.test(row.wikiDataId)) {
      wikiDataIds.push(Number(row.wikiDataId.slice(1)));
    } else {
      throw new Error(`Invalid Wikidata id for city ${row.id}: ${row.wikiDataId}`);
    }
  }
  return {
    format: CITY_COLUMNS_FORMAT,
    formatVersion: CITY_COLUMNS_FORMAT_VERSION,
    count: rows.length,
    coordinateScale: CITY_COORDINATE_SCALE,
    encoding: ENCODING,
    columns: {
      id: toDeltas(rows.map((row) => row.id)),
      name: names.join('\n'),
      stateId: toRuns(rows.map((row) => row.stateId)),
      countryId: toRuns(rows.map((row) => row.countryId)),
      latitude: toDeltas(latitudes),
      longitude: toDeltas(longitudes),
      wikiDataId: wikiDataIds,
    },
  };
}

export function decodeCities(file: CityColumns): CityRow[] {
  if (!file || file.format !== CITY_COLUMNS_FORMAT) {
    throw new Error('Not a CountryStateCity city columns file');
  }
  if (file.formatVersion !== CITY_COLUMNS_FORMAT_VERSION) {
    throw new Error(`Unsupported city columns format version: ${file.formatVersion}`);
  }
  const { columns, count, coordinateScale } = file;
  const names = count === 0 ? [] : columns.name.split('\n');
  const ids = fromDeltas(columns.id);
  const stateIds = fromRuns(columns.stateId);
  const countryIds = fromRuns(columns.countryId);
  const latitudes = fromDeltas(columns.latitude);
  const longitudes = fromDeltas(columns.longitude);
  for (const [name, column] of [
    ['name', names],
    ['id', ids],
    ['stateId', stateIds],
    ['countryId', countryIds],
    ['latitude', latitudes],
    ['longitude', longitudes],
    ['wikiDataId', columns.wikiDataId],
  ] as const) {
    if (column.length !== count) {
      throw new Error(`City column ${name} has ${column.length} values; expected ${count}`);
    }
  }
  const rows: CityRow[] = new Array(count);
  for (let index = 0; index < count; index += 1) {
    const qid = columns.wikiDataId[index];
    rows[index] = {
      id: ids[index],
      name: names[index],
      stateId: stateIds[index],
      countryId: countryIds[index],
      latitude: latitudes[index] / coordinateScale,
      longitude: longitudes[index] / coordinateScale,
      wikiDataId: qid === 0 ? null : `Q${qid}`,
    };
  }
  return rows;
}

/** Rounds a source coordinate to the precision the city file stores. */
export function roundCityCoordinate(value: number | string): number {
  return Math.round(Number(value) * CITY_COORDINATE_SCALE) / CITY_COORDINATE_SCALE;
}

function scaleCoordinate(value: number, id: number): number {
  const scaled = Math.round(value * CITY_COORDINATE_SCALE);
  if (!Number.isFinite(value) || scaled / CITY_COORDINATE_SCALE !== value) {
    throw new Error(`City ${id} coordinate ${value} is not stored at 1/${CITY_COORDINATE_SCALE}`);
  }
  return scaled;
}

function toDeltas(values: number[]): number[] {
  return values.map((value, index) => (index === 0 ? value : value - values[index - 1]));
}

function fromDeltas(deltas: number[]): number[] {
  let previous = 0;
  return deltas.map((delta) => (previous += delta));
}

function toRuns(values: number[]): number[] {
  const runs: number[] = [];
  for (const value of values) {
    if (runs.length > 0 && runs[runs.length - 2] === value) runs[runs.length - 1] += 1;
    else runs.push(value, 1);
  }
  return runs;
}

function fromRuns(runs: number[]): number[] {
  const values: number[] = [];
  for (let index = 0; index < runs.length; index += 2) {
    for (let repeat = 0; repeat < runs[index + 1]; repeat += 1) values.push(runs[index]);
  }
  return values;
}
