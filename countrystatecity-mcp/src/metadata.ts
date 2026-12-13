// The version is inlined at build time; the data snapshot comes from the installed core package.
import { version } from '../../package.json';
import productionManifest from '../../data/production-manifest.json' with { type: 'json' };

const { dataVersion, digest, digestAlgorithm, generatedAt } = productionManifest;

export const snapshotMetadata = Object.freeze({
  packageVersion: version,
  dataVersion,
  generatedAt,
  digestAlgorithm,
  digest,
  coverageUrl: 'https://countrystatecity.tansuasici.com/docs/data-coverage',
});
