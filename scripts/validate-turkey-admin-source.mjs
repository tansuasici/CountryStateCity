import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const readJson = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const [
  source,
  reconciliation,
  aliases,
  districtLayer,
  migration,
  corrections,
  districtBoundaries,
  provinceBoundaries,
  cities,
] = await Promise.all([
  readJson('../data/sources/tr-admin-2026-08-05.json'),
  readJson('../analysis/turkey_admin_reconciliation_report.json'),
  readJson('../analysis/turkey_admin_reviewed_aliases.json'),
  readJson('../data/admin/districts/tr.json'),
  readJson('../data/migrations/tr-city-to-district.json'),
  readJson('../analysis/turkey_district_corrections.json'),
  readJson('../data/boundaries/tr/turkey-districts.geojson'),
  readJson('../data/boundaries/tr/turkey-provinces.geojson'),
  readJson('../data/city.json'),
]);

assert.equal(source.schemaVersion, 1);
assert.equal(source.snapshotDate, '2026-08-05');
assert.equal(source.counts.provinces, 81);
assert.equal(source.counts.districts, 922);
assert.equal(source.identityPolicy.districtCode, null);
assert.match(source.identityPolicy.districtCodeStatus, /no authoritative district code/i);

const provinceCodes = new Set(source.provinces.map((item) => item.provinceCode));
const districtIds = new Set(source.districts.map((item) => item.sourceId));
assert.equal(provinceCodes.size, 81);
assert.equal(districtIds.size, 922);
assert.equal(
  source.provinces.reduce((sum, province) => sum + province.districtCount, 0),
  922
);
assert.equal(
  source.districts.filter((district) => !provinceCodes.has(district.provinceCode)).length,
  0
);
assert.deepEqual(
  source.districts
    .filter((district) => district.coordinateStatus === 'missing')
    .map((district) => district.sourceId)
    .sort(),
  ['icisleri:08:kemalpasa', 'icisleri:30:derecik']
);

assert.equal(aliases.aliases.length, 3);
assert.equal(reconciliation.counts.exactMatches, 922);
assert.equal(reconciliation.counts.unmatchedHgmCenters, 0);
assert.equal(reconciliation.counts.unmatchedOfficialDistricts, 0);
assert.equal(reconciliation.counts.officialCoordinatesMissing, 2);
assert.equal(reconciliation.counts.coordinateConflictsOver5Km, 12);
assert.equal(reconciliation.counts.coordinateConflictsOver25Km, 4);
assert.equal(reconciliation.gate.hierarchyPasses, true);
assert.equal(reconciliation.gate.coordinatePasses, false);
assert.equal(reconciliation.gate.officialDistrictCodeAvailable, false);
assert.equal(reconciliation.gate.passes, false);

assert.equal(districtLayer.schemaVersion, 1);
assert.equal(districtLayer.countryCode, 'TR');
assert.equal(districtLayer.counts.provinces, 81);
assert.equal(districtLayer.counts.districts, 973);
assert.equal(districtLayer.counts.coordinateCorroborated, 10);
assert.equal(districtLayer.counts.coordinateCorrected, 2 + corrections.coordinates.length);
assert.equal(districtLayer.counts.coordinateReviewRequired, 0);
assert.equal(districtLayer.counts.reviewedLegacyAliases, 3);
assert.equal(districtLayer.counts.reviewedGeoNamesAliases, 6);
assert.equal(new Set(districtLayer.districts.map((item) => item.id)).size, 973);
assert.equal(new Set(districtLayer.districts.map((item) => item.publicId)).size, 973);
assert.equal(new Set(districtLayer.districts.map((item) => item.geoNameId)).size, 973);
assert.equal(districtLayer.districts.filter((item) => item.name.endsWith(' İlçesi')).length, 0);
const central = districtLayer.districts.filter((item) => item.isCentralDistrict);
assert.equal(central.length, 51);
assert.equal(districtLayer.counts.centralDistricts, 51);
assert.equal(new Set(central.map((item) => item.stateCode)).size, 51);
assert.equal(districtLayer.districts.filter((item) => item.name === 'Merkez').length, 51);
for (const district of central) {
  assert.equal(district.name, 'Merkez');
  assert.deepEqual(district.aliases, [district.stateName, `${district.stateName} Merkez`]);
}
// A central district and an official (kaymakamlık) district never share a province and name.
assert.equal(
  new Set(districtLayer.districts.map((item) => `${item.stateCode}:${item.name}`)).size,
  973
);
assert.equal(districtLayer.districts.find((item) => item.id === 107956)?.name, 'Kahramankazan');
assert.equal(districtLayer.districts.find((item) => item.id === 999001)?.name, 'Efeler');
assert.equal(districtLayer.districts.find((item) => item.id === 107590)?.name, 'Ereğli');
const expectedCorrected = new Map([
  [108414, ['openstreetmap', '37.01974120', '35.39899190']],
  [107863, ['openstreetmap', '40.98109600', '29.06514473']],
  ...corrections.coordinates.map((entry) => [
    entry.cityId,
    [
      entry.source.id.startsWith('wikidata-') ? 'wikidata' : 'openstreetmap',
      entry.after.latitude,
      entry.after.longitude,
    ],
  ]),
]);
const corrected = districtLayer.districts.filter((item) => item.coordinateStatus === 'corrected');
assert.equal(corrected.length, expectedCorrected.size);
for (const item of corrected) {
  assert.deepEqual(
    [item.coordinateSource, item.latitude, item.longitude],
    expectedCorrected.get(item.id),
    `Unexpected corrected centre for ${item.publicId}`
  );
}

// Every district centre lies inside its own district polygon, and every Türkiye
// city row lies inside its own province polygon unless it is on the reviewed
// queue of known hierarchy defects.
const districtGeometry = new Map(
  districtBoundaries.features.map((feature) => [feature.properties.id, feature.geometry])
);
for (const district of districtLayer.districts) {
  const geometry = districtGeometry.get(district.id);
  assert.ok(geometry, `Missing boundary for ${district.publicId}`);
  assert.ok(
    containsPoint(geometry, Number(district.longitude), Number(district.latitude)),
    `${district.publicId} (${district.name}) centre is outside its own district boundary`
  );
}
const provinceGeometry = new Map(
  provinceBoundaries.features.map((feature) => [feature.properties.id, feature.geometry])
);
const knownParentDefects = new Set(
  corrections.reviewQueue
    .filter((entry) => entry.reasonCode === 'parent-mismatch')
    .map((entry) => entry.cityId)
);
const outsideProvince = cities
  .filter((city) => city.countryCode === 'TR' && city.latitude !== '' && city.latitude !== null)
  .filter(
    (city) =>
      !containsPoint(
        provinceGeometry.get(city.stateId),
        Number(city.longitude),
        Number(city.latitude)
      )
  )
  .map((city) => city.id);
assert.deepEqual(outsideProvince.sort(), [...knownParentDefects].sort());

// Every district carries a unique HDX COD-AB P-code under its province P-code.
const hdxPcodes = districtLayer.districts.map((item) => item.hdxPcode);
assert.equal(new Set(hdxPcodes).size, 973);
assert.equal(districtLayer.counts.hdxPcodes, 973);
for (const district of districtLayer.districts) {
  assert.equal(district.hdxProvincePcode, `TUR.${district.stateCode.padStart(3, '0')}`);
  assert.match(
    district.hdxPcode,
    new RegExp(`^${district.hdxProvincePcode.replace('.', '\\.')}\\.\\d{3}$`)
  );
}

// District items are unique and every corrected QID is the published one.
const districtQids = districtLayer.districts.map((item) => item.wikiDataId).filter(Boolean);
assert.equal(new Set(districtQids).size, districtQids.length);
for (const entry of corrections.wikidata) {
  assert.equal(
    districtLayer.districts.find((item) => item.id === entry.districtId)?.wikiDataId,
    entry.after
  );
}
for (const district of districtLayer.districts) {
  assert.equal(district.publicId, `csc:district:${district.id}`);
  assert.equal(district.entityType, 'district');
  assert.equal(district.officialDistrictCode, null);
  assert.ok(provinceCodes.has(district.stateCode));
}

assert.equal(migration.schemaVersion, 1);
assert.equal(migration.mode, 'non-destructive-alias');
assert.equal(migration.counts.districtAliases, 968);
assert.equal(migration.counts.remainingPlaces, 58);
assert.equal(new Set(migration.aliases.map((item) => item.legacyPublicId)).size, 968);
assert.equal(new Set(migration.remainingPlaces.map((item) => item.publicId)).size, 58);
assert.equal(
  new Set([
    ...migration.aliases.map((item) => item.legacyPublicId),
    ...migration.remainingPlaces.map((item) => item.publicId),
  ]).size,
  1026
);
const districtPublicIds = new Set(districtLayer.districts.map((item) => item.publicId));
for (const item of migration.aliases) assert.ok(districtPublicIds.has(item.districtPublicId));

console.log(
  `Türkiye district layer passed: 81 provinces, 973 districts (51 central), 968 legacy aliases, 58 remaining places; ${districtLayer.counts.coordinateCorroborated} coordinate conflicts corroborated, ${corrected.length} corrected and 0 unresolved; every centre is inside its own district. The missing official-code limitation remains explicit.`
);

function containsPoint(geometry, x, y) {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  return polygons.some(
    ([outer, ...holes]) => insideRing(outer, x, y) && !holes.some((hole) => insideRing(hole, x, y))
  );
}

function insideRing(ring, x, y) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
