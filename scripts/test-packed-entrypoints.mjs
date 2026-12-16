import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { REMOVED_PACKAGE_EXPORTS } from './lib/reference-data.mjs';

const root = path.resolve(import.meta.dirname, '..');
const removedSpecifiers = JSON.stringify(
  REMOVED_PACKAGE_EXPORTS.map((entry) => `@tansuasici/country-state-city/${entry.slice(2)}`)
);
const temporaryRoot = await mkdtemp(path.join(tmpdir(), 'csc-packed-entrypoints-'));
// The package must find its data no matter which directory the process was started from.
const unrelatedDirectory = await mkdtemp(path.join(tmpdir(), 'csc-unrelated-cwd-'));

try {
  const packResult = run(
    'npm',
    ['pack', '--json', '--ignore-scripts', '--pack-destination', temporaryRoot],
    root
  );
  const tarball = path.join(temporaryRoot, JSON.parse(packResult.stdout)[0].filename);
  // The MCP server is its own package since 4.0; install it next to the core tarball it depends on.
  const mcpPackResult = run(
    'npm',
    ['pack', '--json', '--ignore-scripts', '--pack-destination', temporaryRoot],
    path.join(root, 'countrystatecity-mcp')
  );
  const mcpTarball = path.join(temporaryRoot, JSON.parse(mcpPackResult.stdout)[0].filename);
  assert.deepEqual(
    JSON.parse(mcpPackResult.stdout)[0]
      .files.map((file) => file.path)
      .sort(),
    ['LICENSE', 'README.md', 'dist/index.js', 'package.json']
  );
  await writeFile(
    path.join(temporaryRoot, 'package.json'),
    `${JSON.stringify({ private: true, type: 'module' }, null, 2)}\n`
  );
  run(
    'npm',
    [
      'install',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '--no-package-lock',
      tarball,
      mcpTarball,
    ],
    temporaryRoot
  );
  await writeFile(
    path.join(temporaryRoot, 'entrypoints.mjs'),
    `
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { CountryStateCity as rootApi, decodeCities } from '@tansuasici/country-state-city';
import { CountryStateCity as nodeApi } from '@tansuasici/country-state-city/node';
import { CountryStateCity as browserApi } from '@tansuasici/country-state-city/browser';
import cityColumns from '@tansuasici/country-state-city/data/cities.columnar.json' with { type: 'json' };
import * as lite from '@tansuasici/country-state-city/countries-lite';

for (const api of [rootApi, nodeApi, browserApi]) {
  assert.deepEqual(api.getStats(), { countries: 250, states: 4963, cities: 147737, districts: 973 });
  assert.equal((await api.getCityById(107863))?.name, 'Kadıköy');
}
for (const api of [rootApi, browserApi]) {
  const kadikoy = await api.getCityById(107863);
  assert.equal(typeof kadikoy.latitude, 'number');
  assert.equal(typeof kadikoy.longitude, 'number');
}
// The lightweight entry needs no import attributes and agrees with the full package.
assert.equal(lite.countries.length, 250);
assert.deepEqual(lite.neighboursOf('tr'), ['AM', 'AZ', 'BG', 'GE', 'GR', 'IQ', 'IR', 'SY']);
assert.deepEqual(lite.neighboursOf('IS'), []);
assert.equal(lite.getCountry('TUR').translations.tr, 'Türkiye');
for (const country of lite.countries) {
  assert.deepEqual(country.neighbours, rootApi.getCountryByIso2(country.iso2).neighbours);
}
// Formatters are bundled since 4.2: YAML and XML work with no runtime dependencies installed.
assert.match(rootApi.getAllCountries('yaml'), /^- id: /);
assert.match(rootApi.getAllCountries('xml'), /^<countries>/);
const decodedCities = decodeCities(cityColumns);
assert.equal(decodedCities.length, 147737);
assert.deepEqual(Object.keys(decodedCities[0]), [
  'id',
  'name',
  'stateId',
  'countryId',
  'latitude',
  'longitude',
  'wikiDataId',
]);
await assert.rejects(
  import('@tansuasici/country-state-city/data/cities.optimized.json', { with: { type: 'json' } }),
  { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' }
);
// Reference files moved to the website in 4.0; their old exports must fail loudly.
for (const specifier of ${removedSpecifiers}) {
  await assert.rejects(import(specifier, { with: { type: 'json' } }), {
    code: 'ERR_PACKAGE_PATH_NOT_EXPORTED',
  });
}
for (const kept of ['districts/tr.json', 'coverage-report.json', 'production-manifest.json']) {
  await import('@tansuasici/country-state-city/data/' + kept, { with: { type: 'json' } });
}
const require = createRequire(import.meta.url);
assert.equal(require('@tansuasici/country-state-city').CountryStateCity.getAllCountries().length, 250);
await assert.rejects(import('@tansuasici/country-state-city/mcp'), {
  code: 'ERR_PACKAGE_PATH_NOT_EXPORTED',
});
console.log('core entrypoints ok');
`
  );
  // Zero runtime dependencies: the formatter libraries must not be installed with the core package
  // (the MCP package's own dependencies are allowed).
  const corePackage = JSON.parse(
    await readFile(
      path.join(temporaryRoot, 'node_modules/@tansuasici/country-state-city/package.json'),
      'utf8'
    )
  );
  assert.equal(corePackage.dependencies, undefined);
  const installed = await readdir(path.join(temporaryRoot, 'node_modules'));
  for (const name of ['js-yaml', 'xml-js', 'sax', 'argparse']) {
    assert(!installed.includes(name), `${name} is installed with the package`);
  }
  // The lightweight entry is one self-contained module: it must not import data files or modules.
  const liteSource = await readFile(
    path.join(
      temporaryRoot,
      'node_modules/@tansuasici/country-state-city/countrystatecity-npm/dist/countries-lite.js'
    ),
    'utf8'
  );
  assert.doesNotMatch(liteSource, /\bimport\s*[\s{*"'(]|\brequire\(/);
  const entrypoints = run(
    'node',
    [path.join(temporaryRoot, 'entrypoints.mjs')],
    unrelatedDirectory
  );
  assert.equal(entrypoints.stdout.trim().split('\n').at(-1), 'core entrypoints ok');
  const mcpPath = path.join(temporaryRoot, 'node_modules/.bin/country-state-city-mcp');
  // Published declarations must resolve every re-export and describe the async city API, under
  // both bundler and Node (nodenext) resolution; nodenext needs explicit .js extensions.
  await writeFile(
    path.join(temporaryRoot, 'consumer.ts'),
    `
import { CountryStateCity, decodeCities, type City, type CityColumns } from '@tansuasici/country-state-city';
import { neighboursOf, getCountry, type CountryLite } from '@tansuasici/country-state-city/countries-lite';
const neighbours: string[] = neighboursOf('TR');
const turkishName: string | null | undefined = getCountry('TR')?.translations.tr;
const lite: CountryLite | undefined = getCountry('DE');
const decode: (file: CityColumns) => ReturnType<typeof decodeCities> = decodeCities;
const cities: City[] | string = await CountryStateCity.getCitiesByStateId(2170);
const latitude: number | null = CountryStateCity.getCountryByIso2('TR')?.latitude ?? null;
// @ts-expect-error city methods return a Promise that must be awaited
CountryStateCity.getCitiesByStateId(2170).length;
export { decode, cities, latitude, neighbours, turkishName, lite };
`
  );
  for (const [module, moduleResolution] of [
    ['esnext', 'bundler'],
    ['nodenext', 'nodenext'],
  ]) {
    run(
      'node',
      [
        path.join(root, 'node_modules/typescript/bin/tsc'),
        '--noEmit',
        '--strict',
        '--target',
        'es2022',
        '--module',
        module,
        '--moduleResolution',
        moduleResolution,
        'consumer.ts',
      ],
      temporaryRoot
    );
  }
  assert((await readFile(mcpPath, 'utf8')).startsWith('#!/usr/bin/env node'));
  run('node', ['--check', mcpPath], temporaryRoot);
  // The bin must read the snapshot from the installed core package, not carry its own copy.
  const mcpSource = await readFile(mcpPath, 'utf8');
  assert(mcpSource.includes('@tansuasici/country-state-city/data/production-manifest.json'));
  assert(Buffer.byteLength(mcpSource) < 50_000, 'MCP bin bundles data or dependencies');
  const initialize = {
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2025-03-26',
      capabilities: {},
      clientInfo: { name: 'packed-test', version: '1.0.0' },
    },
  };
  const mcp = run(mcpPath, [], unrelatedDirectory, `${JSON.stringify(initialize)}\n`);
  const { serverInfo } = JSON.parse(mcp.stdout.trim().split('\n')[0]).result;
  assert.equal(
    serverInfo.version,
    JSON.parse(await readFile(path.join(root, 'package.json'))).version
  );
  console.log(
    'Packed entrypoints passed: root ESM, Node ESM/CJS, browser ESM, countries-lite, zero runtime dependencies, city columns, published types, removed reference exports, and the separate MCP package.'
  );
} finally {
  await rm(temporaryRoot, { recursive: true, force: true });
  await rm(unrelatedDirectory, { recursive: true, force: true });
}

function run(command, args, cwd, input) {
  const result = spawnSync(command, args, {
    cwd,
    input,
    encoding: 'utf8',
    env: { ...process.env, npm_config_loglevel: 'silent' },
  });
  if (result.status !== 0)
    throw new Error(`${command} ${args.join(' ')} failed:\n${result.stdout}\n${result.stderr}`);
  return result;
}
