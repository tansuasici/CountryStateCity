// Named imports let the bundler keep only these fields instead of both whole files.
import { version } from '../../package.json';
import {
  dataVersion,
  digest,
  digestAlgorithm,
  generatedAt,
} from '../../data/production-manifest.json';

export const snapshotMetadata = Object.freeze({
  packageVersion: version,
  dataVersion,
  generatedAt,
  digestAlgorithm,
  digest,
  coverageUrl: 'https://countrystatecity.tansuasici.com/docs/data-coverage',
});
