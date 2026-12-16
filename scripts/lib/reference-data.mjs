// Policy, report and migration files that the package does not read at run time. Since 4.0 they
// are no longer in the npm package; the website publishes each release's copy under
// /data/reference/<packageVersion>/<path>, where <path> is the old package export subpath.
export const REFERENCE_DATA_FILES = [
  ['country-metadata-policy.json', 'data/country-metadata-policy.json'],
  ['schema-normalization-policy.json', 'data/schema-normalization-policy.json'],
  ['timezone-policy.json', 'data/timezone-policy.json'],
  ['entity-level-policy.json', 'data/entity-level-policy.json'],
  ['entity-level-report.json', 'data/entity-level-report.json'],
  ['location-display.json', 'data/location-display.json'],
  ['identity-policy.json', 'data/identity-policy.json'],
  ['identity/wikidata-qid-policy.json', 'data/identity/wikidata-qid-policy.json'],
  ['coverage-policy.json', 'data/coverage-policy.json'],
  ['quality-policy.json', 'data/quality-policy.json'],
  ['quality-exceptions.json', 'data/quality-exceptions.json'],
  ['quality-report.json', 'data/quality-report.json'],
  ['package-budget.json', 'data/package-budget.json'],
  ['distribution-manifest.json', 'data/distribution-manifest.json'],
  ['geography/city-coordinate-policy.json', 'data/geography/city-coordinate-policy.json'],
  ['geography/state-coordinate-policy.json', 'data/geography/state-coordinate-policy.json'],
  ['geography/reverse-geocoding-policy.json', 'data/geography/reverse-geocoding-policy.json'],
  ['geography/reverse-geocoding-benchmark.json', 'data/geography/reverse-geocoding-benchmark.json'],
  ['versions/index.json', 'data/versions/index.json'],
  ['subscriptions/policy.json', 'data/subscriptions/policy.json'],
  ['search/policy.json', 'data/search/policy.json'],
  ['search/golden-queries.json', 'data/search/golden-queries.json'],
  ['contributions/policy.json', 'data/contributions/policy.json'],
  ['contributions/ledger.json', 'data/contributions/ledger.json'],
  ['contributions/metrics.json', 'data/contributions/metrics.json'],
  ['sources/natural-earth-admin1-5.1.1.json', 'data/sources/natural-earth-admin1-5.1.1.json'],
  [
    'sources/geonames-countryinfo-2026-12-15.json',
    'data/sources/geonames-countryinfo-2026-12-15.json',
  ],
  ['migrations/index.json', 'data/migrations/index.json'],
  ['provenance.json', 'data/provenance.json'],
  ['migrations/city-id-migrations.json', 'data/migrations/city-id-migrations.json'],
  ['migrations/tr-city-to-district.json', 'data/migrations/tr-city-to-district.json'],
];

/** Package exports removed in 4.0: the reference files above plus the boundary assets. */
export const REMOVED_PACKAGE_EXPORTS = [
  ...REFERENCE_DATA_FILES.map(([publishPath]) => `./data/${publishPath}`),
  './data/boundaries/manifest.json',
  './data/boundaries/tr/overview.json',
];
