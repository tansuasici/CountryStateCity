// The 51 central districts of the non-metropolitan provinces are reviewed separately: they have no
// kaymakamlık, so the official governorate list behind the other districts does not contain them.
// Every function here is idempotent.

export function applyToDistrictLayer(layer, supplement, states, country) {
  const statesById = new Map(states.map((state) => [state.id, state]));
  const districts = layer.districts.filter((district) => !district.isCentralDistrict);

  for (const record of supplement.districts) {
    const state = statesById.get(record.stateId);
    if (!state) throw new Error(`Unknown province for central district: ${record.stateCode}`);
    districts.push({
      id: record.districtId,
      publicId: `csc:district:${record.districtId}`,
      name: 'Merkez',
      aliases: [state.name, `${state.name} Merkez`],
      entityType: 'district',
      isCentralDistrict: true,
      countryId: country.id,
      countryCode: country.iso2,
      countryName: country.name,
      stateId: state.id,
      stateCode: state.stateCode,
      stateName: state.name,
      latitude: record.latitude,
      longitude: record.longitude,
      coordinateStatus: 'source',
      coordinateSource: 'openstreetmap',
      coordinateValidation: `admin-centre:node/${record.osmNodeId}`,
      geoNameId: record.geoNameId,
      wikiDataId: record.wikiDataId,
      officialDistrictCode: null,
      officialDistrictCodeStatus: 'not-published-by-validation-source',
      sourceSnapshotDate: supplement.snapshotDate.slice(0, 10),
    });
  }

  districts.sort(
    (left, right) =>
      Number(left.stateCode) - Number(right.stateCode) || compareText(left.name, right.name)
  );
  const count = (status) => districts.filter((item) => item.coordinateStatus === status).length;

  layer.districts = districts;
  layer.counts.districts = districts.length;
  layer.counts.centralDistricts = supplement.districts.length;
  layer.counts.coordinateSource = count('source');
  if (!layer.sources.some((source) => source.id === 'wikidata')) {
    layer.sources.push({
      id: 'wikidata',
      role: 'central district item identity',
      license: 'CC0-1.0',
    });
  }
  return layer;
}

export function applyToMigration(migration, supplement, states) {
  const statesById = new Map(states.map((state) => [state.id, state]));
  const remaining = new Map(migration.remainingPlaces.map((place) => [place.id, place]));
  const aliased = new Set(migration.aliases.map((alias) => alias.legacyPublicId));

  for (const record of supplement.districts) {
    const legacyPublicId = `csc:city:${record.districtId}`;
    if (record.newIdentity || aliased.has(legacyPublicId)) continue;
    const place = remaining.get(record.districtId);
    if (!place) throw new Error(`Legacy place is not available: ${legacyPublicId}`);
    remaining.delete(record.districtId);
    migration.aliases.push({
      legacyPublicId,
      districtPublicId: `csc:district:${record.districtId}`,
      legacyName: place.name,
      canonicalName: 'Merkez',
      stateId: record.stateId,
      stateCode: statesById.get(record.stateId).stateCode,
      matchMethod: 'reviewed-central-district',
      relationship: 'legacy-city-record-reclassified-as-district-centre',
    });
  }

  migration.aliases.sort((left, right) =>
    compareText(left.districtPublicId, right.districtPublicId)
  );
  migration.remainingPlaces = [...remaining.values()].sort((left, right) => left.id - right.id);
  migration.counts.districtAliases = migration.aliases.length;
  migration.counts.remainingPlaces = migration.remainingPlaces.length;
  return migration;
}

export function applyToBoundaryManifest(manifest, supplement, states) {
  const statesById = new Map(states.map((state) => [state.id, state]));
  const central = new Set(supplement.districts.map((record) => record.osm.relationId));
  const districts = manifest.districts.filter((item) => !central.has(item.osmRelationId));

  for (const record of supplement.districts) {
    districts.push({
      id: record.districtId,
      publicId: `csc:district:${record.districtId}`,
      name: 'Merkez',
      stateId: record.stateId,
      stateCode: record.stateCode,
      officialCode: null,
      officialCodeStatus: 'not-published-by-validation-source',
      matchMethod: 'reviewed-relation-id',
      osmRelationId: record.osm.relationId,
      osmVersion: record.osm.version,
      osmTimestamp: record.osm.timestamp,
      osmChangeset: record.osm.changeset,
      osmName: record.osm.name,
      osmNetwork: record.osm.network ?? null,
      osmWikidataId: record.osm.wikidata ?? null,
      sourceSnapshotDate: supplement.snapshotDate,
    });
  }

  // Neighbours whose border with a central district changed after the base snapshot.
  for (const refreshed of supplement.refreshedRelations) {
    const item = districts.find((district) => district.osmRelationId === refreshed.relationId);
    if (!item) throw new Error(`Refreshed relation is not pinned: ${refreshed.relationId}`);
    item.osmVersion = refreshed.version;
    item.osmTimestamp = refreshed.timestamp;
    item.osmChangeset = refreshed.changeset;
    item.sourceSnapshotDate = supplement.snapshotDate;
    item.refreshed = true;
  }

  // Province names follow the canonical state records.
  for (const item of districts) item.stateName = statesById.get(item.stateId).name;
  for (const province of manifest.provinces) province.name = statesById.get(province.id).name;

  manifest.districts = districts.sort(
    (left, right) =>
      left.stateCode.localeCompare(right.stateCode) || left.name.localeCompare(right.name, 'tr')
  );
  manifest.counts.districts = districts.length;
  return manifest;
}

function compareText(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}
